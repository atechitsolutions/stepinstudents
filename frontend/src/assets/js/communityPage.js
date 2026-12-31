
import { communityApi as api } from "../../services/communityService.js";
import { getCurrentUser, isAuthenticated } from "../../services/authService.js";
import { initCommunityFeed } from "./communityFeed.js";
import { initCommunityProfile } from "./communityProfile.js";
import {
    communityAvatarHtml,
    hydrateCommunityAvatars,
    refreshCommunityAvatar,
} from "./communityAvatar.js";

const escapeHtml = (value = "") =>
    String(value ?? "").replace(
        /[&<>"']/g,
        (c) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[c],
    );

const dateLabel = (date) =>
    date
        ? new Intl.DateTimeFormat("en-IN", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
          }).format(new Date(date))
        : "";

export function initCommunityPage() {
    const root = document.querySelector("#community-page");
    if (!root || root.dataset.ready) return;

    root.dataset.ready = "true";

    const state = {
        profile: null,
        communityMessages: [],
        communityChatOpened: false,
        communityHasOlder: false,
        communityLoading: false,
        students: [],
        friends: [],
        incoming: [],
        outgoing: [],
        conversations: [],
        notifications: [],
        activeConversation: null,
        messages: [],
        hasOlderMessages: false,
        page: 0,
        totalPages: 1,
        filters: {},
        timer: null,
        toastTimer: null,
        chatImageData: null,
    };

    const select = (selector) => root.querySelector(selector);

    const toast = (message, error = false) => {
        const node = select("[data-community-toast]");
        if (!node) return;

        node.textContent = message;
        node.classList.toggle("is-error", error);
        node.classList.add("is-visible");

        clearTimeout(state.toastTimer);

        state.toastTimer = setTimeout(() => node.classList.remove("is-visible"), 3400);
    };

    const run = async (action, successMessage) => {
        try {
            await action();

            if (successMessage) toast(successMessage);

            return true;
        } catch (error) {
            toast(error.message || "Something went wrong. Please try again.", true);

            return false;
        }
    };

    const signedInUser = getCurrentUser();
    const hasLoginToken = isAuthenticated();
    const isCommunityStudent =
        hasLoginToken && String(signedInUser?.role || "").toUpperCase() === "STUDENT";
    const currentUserId = isCommunityStudent ? Number(signedInUser?.userId) || null : null;
    const profileUsernameById = new Map();

    const avatar = (person, large = false) => communityAvatarHtml(person, large);

    // Use the site's existing authentication modal for visitors who select a protected feature.
    function requireStudentAccess() {
        if (isCommunityStudent) return true;

        if (!hasLoginToken) {
            const loginLink = select('[data-community-chat-signin] [data-auth-required="true"]');
            if (loginLink) {
                loginLink.click();
            } else {
                window.location.href = "/login";
            }
        } else {
            const role = signedInUser?.role || "unknown";
            toast(
                `Community features require a Student account. Your current account role is ${role}.`,
                true,
            );
        }

        return false;
    }

    // Set the guest UI immediately, before the public chat request completes.
    const communityChatForm = select("[data-community-chat-form]");
    const communityChatSignIn = select("[data-community-chat-signin]");
    if (communityChatForm) communityChatForm.hidden = !isCommunityStudent;
    if (communityChatSignIn) communityChatSignIn.hidden = isCommunityStudent;
    if (!isCommunityStudent) {
        select("[data-my-name]").textContent = "Guest visitor";
        select("[data-my-course]").textContent = hasLoginToken
            ? "Student account required"
            : "Public community access";
        select("[data-community-chat-user-name]").textContent = hasLoginToken
            ? "Read-only access"
            : "Guest visitor";
    }

    const resolveUserNameById = async (userId, name = "") => {
        if (!isCommunityStudent) return "";

        const key = String(userId || "");
        if (!key) return "";
        if (profileUsernameById.has(key)) return profileUsernameById.get(key);

        const pending = (async () => {
            const known = [
                ...state.students,
                ...state.friends.map((item) => item.student),
                ...state.incoming.map((item) => item.student),
                ...state.outgoing.map((item) => item.student),
                ...state.conversations.map((item) => item.student),
            ].find((person) => String(person.userId) === String(userId));
            if (known?.username) return known.username;

            const result = await api.discover({ q: name, page: 0, size: 40 });
            const match = (result.content || []).find(
                (person) => String(person.userId) === String(userId),
            );
            return match?.username || "";
        })();
        profileUsernameById.set(key, pending);
        const username = await pending.catch(() => "");
        profileUsernameById.set(key, username);
        return username;
    };

    const hydrateAvatars = (scope) => hydrateCommunityAvatars(scope || root, resolveUserNameById);

    function renderCommunityMessages({ keepPosition = false } = {}) {
        const list = select("[data-community-chat-list]");
        if (!list) return;

        const oldHeight = list.scrollHeight;
        const oldTop = list.scrollTop;
        const nearBottom = oldHeight - oldTop - list.clientHeight < 120;

        const olderButton = state.communityHasOlder
            ? `<button class="community-load-older" data-community-chat-older ${state.communityLoading ? "disabled" : ""}>${state.communityLoading ? "Loading…" : "Load earlier messages"}</button>`
            : "";

        const messages = state.communityMessages
            .map((message) => {
                const senderName = message.senderName || "Community member";
                const own =
                    isCommunityStudent &&
                    currentUserId &&
                    Number(message.senderId) === currentUserId;
                const reactions = message.reactions || [];

                const reactionButtons = isCommunityStudent
                    ? ["👍", "❤️", "😂", "😮", "😢", "🎉"]
                          .map((emoji) => {
                              const reaction = reactions.find((item) => item.emoji === emoji);

                              return `
                    <button
                        type="button"
                        class="community-chat-reaction${reaction?.reactedByMe ? " is-selected" : ""}"
                        data-community-react="${message.id}"
                        data-reaction-emoji="${emoji}"
                        aria-label="React with ${emoji}"
                        aria-pressed="${Boolean(reaction?.reactedByMe)}"
                    >
                        ${emoji}${reaction?.count ? `<span>${reaction.count}</span>` : ""}
                    </button>
                `;
                          })
                          .join("")
                    : "";

                const publicReactionSummary = !isCommunityStudent
                    ? reactions
                          .filter((reaction) => Number(reaction.count) > 0)
                          .map(
                              (reaction) => `
                        <span class="community-chat-reaction" aria-label="${escapeHtml(reaction.emoji)} reaction count ${Number(reaction.count)}">
                            ${escapeHtml(reaction.emoji)}<span>${Number(reaction.count)}</span>
                        </span>
                    `,
                          )
                          .join("")
                    : "";

                const senderAvatar = own
                    ? {
                          userId: currentUserId,
                          username: "me",
                          displayName: signedInUser?.fullName,
                      }
                    : isCommunityStudent && message.senderId
                      ? { senderId: message.senderId, senderName }
                      : { displayName: senderName };

                const senderLabel =
                    isCommunityStudent && message.senderId && !own
                        ? `<button type="button" class="community-chat-author" data-view-profile-id="${escapeHtml(message.senderId)}" data-view-profile-name="${escapeHtml(senderName)}">${escapeHtml(senderName)}</button>`
                        : `<strong>${escapeHtml(senderName)}${own ? " · You" : ""}</strong>`;

                const messageActions = isCommunityStudent
                    ? `
                        <div class="community-group-message-actions">
                            <button
                                type="button"
                                class="community-reaction-toggle"
                                data-community-reaction-toggle
                                aria-label="Show reactions"
                                aria-expanded="false"
                            >😊</button>
                            <div class="community-group-reactions is-collapsed">
                                ${reactionButtons}
                            </div>
                            <div class="community-group-message-tools">
                                ${
                                    own
                                        ? `<button type="button" data-community-delete="${message.id}">Delete</button>`
                                        : `<button type="button" data-community-report="${message.id}">⚑ Report</button>`
                                }
                            </div>
                        </div>
                    `
                    : publicReactionSummary
                      ? `
                        <div class="community-group-message-actions">
                            <div class="community-group-reactions">
                                ${publicReactionSummary}
                            </div>
                        </div>
                    `
                      : "";

                return `
                <article
                    class="community-group-message${own ? " is-own" : ""}"
                    data-message-id="${message.id}"
                >
                    ${communityAvatarHtml(
                        senderAvatar,
                        false,
                        "community-group-avatar",
                    )}

                    <div class="community-group-message-body">
                        ${senderLabel}

                        <div class="community-group-bubble">
                            ${
                                message.imageData
                                    ? `
                                <img
                                    class="community-group-message-image"
                                    src="${escapeHtml(message.imageData)}"
                                    alt="Image shared by ${escapeHtml(senderName)}"
                                    loading="lazy"
                                >
                            `
                                    : ""
                            }

                            ${
                                message.content
                                    ? `
                                <p>${escapeHtml(message.content)}</p>
                            `
                                    : ""
                            }

                            <time>
                                ${escapeHtml(dateLabel(message.createdAt))}
                            </time>
                        </div>

                        ${messageActions}
                    </div>
                </article>
            `;
            })
            .join("");
        list.innerHTML = `
            ${olderButton}
            ${
                messages ||
                `
                <div class="community-empty-state">
                    <span>✦</span>
                    <h3>Start the conversation</h3>
                    <p>Be the first to share a question, idea, or helpful study tip.</p>
                </div>
            `
            }
        `;
        if (isCommunityStudent) hydrateAvatars(list);

        if (!keepPosition || nearBottom) {
            list.scrollTop = list.scrollHeight;
        } else {
            list.scrollTop = list.scrollHeight - oldHeight + oldTop;
        }
    }

    async function loadCommunityMessages({ beforeId = null, quiet = false } = {}) {
        const list = select("[data-community-chat-list]");

        if (!list || state.communityLoading) return;

        state.communityLoading = true;

        if (!quiet && !state.communityMessages.length) {
            list.innerHTML = `
                <div class="community-empty-state">
                    <span>✦</span>
                    <h3>Loading community chat</h3>
                    <p>Getting the latest messages…</p>
                </div>
            `;
        }

        try {
            const items = isCommunityStudent
                ? await api.communityChatMessages(null, beforeId)
                : await api.publicCommunityChatMessages(null, beforeId);

            if (beforeId) {
                state.communityHasOlder = items.length >= 60;

                state.communityMessages = [...items, ...state.communityMessages];

                state.communityLoading = false;

                renderCommunityMessages({
                    keepPosition: true,
                });
            } else {
                state.communityHasOlder = items.length >= 100;
                state.communityMessages = items;

                renderCommunityMessages();
            }

            select("[data-community-chat-form]").hidden = !isCommunityStudent;
            select("[data-community-chat-signin]").hidden = isCommunityStudent;
        } catch (error) {
            if (!quiet) {
                const needsReauthentication =
                    isCommunityStudent && /\((401|403)\)/.test(error.message || "");

                select("[data-community-chat-form]").hidden = !isCommunityStudent || needsReauthentication;
                select("[data-community-chat-signin]").hidden = isCommunityStudent && !needsReauthentication;

                list.innerHTML = needsReauthentication
                    ? `
                        <div class="community-empty-state is-error">
                            <span>↗</span>
                            <h3>Sign in again to join the chat</h3>
                            <p>Your student session may have expired. Sign in again to send messages and use community features.</p>
                            <a class="community-button community-button-primary" href="/community" data-auth-required="true" data-auth-reauth>Sign in again →</a>
                        </div>
                    `
                    : `
                        <div class="community-empty-state is-error">
                            <span>!</span>
                            <h3>Community chat couldn’t connect</h3>
                            <p>${escapeHtml(error.message || "Please check your connection and try again.")}</p>
                            <button class="community-small-button is-primary" data-community-chat-retry>Try again</button>
                        </div>
                    `;
            }
        } finally {
            state.communityLoading = false;
        }
    }

    async function refreshCommunityMessages() {
        if (!state.communityChatOpened || select('[data-panel="community-chat"]')?.hidden) {
            return;
        }

        const lastId = state.communityMessages.at(-1)?.id || 0;

        try {
            const fresh = isCommunityStudent
                ? await api.communityChatMessages(lastId || null)
                : await api.publicCommunityChatMessages(lastId || null);

            if (!fresh.length) return;

            const known = new Set(state.communityMessages.map((message) => message.id));

            state.communityMessages.push(...fresh.filter((message) => !known.has(message.id)));

            renderCommunityMessages({
                keepPosition: true,
            });
        } catch {
            // Keep the shared chat readable during temporary network interruptions.
        }
    }

    function relationshipFor(userId) {
        const incoming = state.incoming.find((r) => r.student.userId === userId);

        const outgoing = state.outgoing.find((r) => r.student.userId === userId);

        if (incoming) return { kind: "incoming", item: incoming };
        if (outgoing) return { kind: "outgoing", item: outgoing };

        if (state.friends.some((r) => r.student.userId === userId)) {
            return { kind: "friend" };
        }

        return { kind: "none" };
    }

    function studentCard(person, mode = "discover") {
        const relationship = relationshipFor(person.userId);

        const tags = (person.interests || [])
            .slice(0, 3)
            .map((tag) => `<span class="community-interest-tag">${escapeHtml(tag)}</span>`)
            .join("");

        let actions = "";

        if (mode === "friend" || relationship.kind === "friend") {
            actions = `
                <button class="community-small-button is-primary" data-message-user="${person.userId}">
                    Message <span>→</span>
                </button>
                ${
                    mode === "friend"
                        ? `<button class="community-icon-button" data-remove-friend="${relationship.itemId || ""}" title="Remove friend" aria-label="Remove friend">⋯</button>`
                        : ""
                }
            `;
        } else if (relationship.kind === "incoming") {
            actions = `
                <button class="community-small-button is-primary" data-accept-request="${relationship.item.id}">Accept</button>
                <button class="community-small-button" data-reject-request="${relationship.item.id}">Decline</button>
            `;
        } else if (relationship.kind === "outgoing") {
            actions = `
                <button class="community-small-button" disabled>Request sent</button>
                <button class="community-icon-button" data-cancel-request="${relationship.item.id}" aria-label="Cancel request">×</button>
            `;
        } else {
            actions = `
                <button class="community-small-button is-primary" data-add-friend="${person.userId}">
                    Add friend <span>＋</span>
                </button>
            `;
        }

        return `
            <article class="community-student-card" data-student-card>
                <div class="community-card-top">
                    <span class="community-card-mark">${person.online ? "ONLINE" : "STUDENT"}</span>
                    <button class="community-icon-button" data-view-profile="${escapeHtml(person.username)}" aria-label="View ${escapeHtml(person.displayName)} profile">↗</button>
                </div>

                <div class="community-card-person">
                    ${avatar(person, true)}
                    <div>
                        <h3><button type="button" class="community-chat-author" data-view-profile="${escapeHtml(person.username)}" data-view-profile-id="${escapeHtml(person.userId)}" data-view-profile-name="${escapeHtml(person.displayName)}">${escapeHtml(person.displayName)}</button></h3>
                        <span>@${escapeHtml(person.username)}</span>
                    </div>
                </div>

                <div class="community-student-meta">
                    ${person.course ? `<span>◈ ${escapeHtml(person.course)}</span>` : ""}
                    ${person.university ? `<span>⌂ ${escapeHtml(person.university)}</span>` : ""}
                    ${person.country ? `<span>◎ ${escapeHtml(person.country)}</span>` : ""}
                </div>

                ${
                    person.bio
                        ? `<p class="community-card-bio">${escapeHtml(person.bio)}</p>`
                        : `<p class="community-card-bio is-muted">A student building their next chapter.</p>`
                }

                ${tags ? `<div class="community-interest-list">${tags}</div>` : ""}

                <div class="community-card-actions">
                    ${actions}
                </div>
            </article>
        `;
    }

    function updateCounts() {
        select('[data-stat="friends"]').textContent = state.friends.length;

        select('[data-stat="requests"]').textContent = state.incoming.length;

        select('[data-stat="unread"]').textContent = state.conversations.reduce(
            (sum, c) => sum + (c.unreadCount || 0),
            0,
        );

        select('[data-tab-count="friends"]').textContent = state.friends.length;

        select('[data-tab-count="requests"]').textContent = state.incoming.length;

        select('[data-tab-count="messages"]').textContent = state.conversations.reduce(
            (sum, c) => sum + (c.unreadCount || 0),
            0,
        );

        select('[data-tab-count="notifications"]').textContent = state.notifications.filter(
            (n) => !n.read,
        ).length;
    }

    async function loadProfile() {
        if (!isCommunityStudent) {
            requireStudentAccess();
            return;
        }

        state.profile = await api.myProfile();

        select("[data-my-name]").textContent = state.profile.displayName;

        select("[data-my-course]").textContent =
            state.profile.course ||
            (state.profile.discoverable ? "Discoverable student" : "Profile hidden from discovery");

        refreshCommunityAvatar(select("[data-my-avatar]"), state.profile);

        const form = select("[data-profile-form]");

        form.elements.username.value = state.profile.username || "";

        form.elements.bio.value = state.profile.bio || "";

        form.elements.university.value = state.profile.university || "";

        form.elements.course.value = state.profile.course || "";

        form.elements.country.value = state.profile.country || "";

        form.elements.interests.value = (state.profile.interests || []).join(", ");

        form.elements.discoverable.checked = state.profile.discoverable;

        form.elements.showOnline.checked = state.profile.showOnline;

        select("[data-profile-name]").value = state.profile.displayName;
    }

    async function loadDiscovery() {
        if (!isCommunityStudent) {
            requireStudentAccess();
            return;
        }

        const results = select("[data-student-results]");

        results.innerHTML = `
            <div class="community-skeleton"></div>
            <div class="community-skeleton"></div>
            <div class="community-skeleton"></div>
        `;

        const data = await api.discover({
            ...state.filters,
            page: state.page,
            size: 9,
        });

        state.students = data.content || [];

        state.totalPages = Math.max(1, data.totalPages || 1);

        if (state.filters.sort === "shared" && state.profile?.interests?.length) {
            const own = new Set(state.profile.interests.map((i) => i.toLowerCase()));

            state.students.sort(
                (a, b) =>
                    (b.interests || []).filter((i) => own.has(i.toLowerCase())).length -
                    (a.interests || []).filter((i) => own.has(i.toLowerCase())).length,
            );
        }

        select("[data-discovery-count]").textContent = `${data.totalElements || 0} profiles`;

        results.innerHTML = state.students.length
            ? state.students.map((p) => studentCard(p)).join("")
            : `
                <div class="community-empty-state">
                    <span>✦</span>
                    <h3>No students found yet</h3>
                    <p>Try another filter, or make your own profile discoverable so classmates can find you.</p>
                    <button class="community-small-button is-primary" data-community-tab-link="profile">Set up my profile →</button>
                </div>
            `;

        select("[data-page-label]").textContent = `Page ${state.page + 1} of ${state.totalPages}`;

        select("[data-page-prev]").disabled = state.page <= 0;

        select("[data-page-next]").disabled = state.page + 1 >= state.totalPages;
    }

    async function loadLists() {
        if (!isCommunityStudent) {
            requireStudentAccess();
            return;
        }

        const [friends, incoming, outgoing, conversations, notifications] = await Promise.all([
            api.friends(),
            api.requests("incoming"),
            api.requests("outgoing"),
            api.conversations(),
            api.notifications(),
        ]);

        state.friends = friends || [];
        state.incoming = incoming || [];
        state.outgoing = outgoing || [];
        state.conversations = conversations || [];
        state.notifications = notifications || [];

        renderFriends();
        renderRequests();
        renderConversations();
        renderNotifications();
        updateCounts();
        hydrateAvatars(root);
    }

    function renderFriends() {
        const target = select("[data-friends-results]");

        target.innerHTML = state.friends.length
            ? state.friends
                  .map((r) => {
                      const card = studentCard(r.student, "friend");

                      return card.replace(`data-remove-friend=""`, `data-remove-friend="${r.id}"`);
                  })
                  .join("")
            : `
                <div class="community-empty-state">
                    <span>◉</span>
                    <h3>Your circle is taking shape</h3>
                    <p>Discover students and send a request to start building your network.</p>
                    <button class="community-small-button is-primary" data-community-tab-link="discover">Discover students →</button>
                </div>
            `;
    }

    function renderRequests() {
        select("[data-incoming-requests]").innerHTML = state.incoming.length
            ? state.incoming.map((r) => studentCard(r.student)).join("")
            : `<p class="community-inline-empty">No incoming requests right now.</p>`;

        select("[data-outgoing-requests]").innerHTML = state.outgoing.length
            ? state.outgoing
                  .map(
                      (r) => `
                    <article class="community-request-card">
                        ${avatar(r.student)}
                        <span>
                            <button type="button" class="community-chat-author" data-view-profile="${escapeHtml(r.student.username)}" data-view-profile-id="${escapeHtml(r.student.userId)}" data-view-profile-name="${escapeHtml(r.student.displayName)}">${escapeHtml(r.student.displayName)}</button>
                            <small>@${escapeHtml(r.student.username)}</small>
                        </span>
                        <button class="community-small-button" data-cancel-request="${r.id}">Cancel</button>
                    </article>
                `,
                  )
                  .join("")
            : `<p class="community-inline-empty">No sent requests.</p>`;
    }

    function renderConversations(filter = "") {
        const target = select("[data-conversation-list]");

        const list = state.conversations.filter(
            (c) => !filter || c.student.displayName.toLowerCase().includes(filter.toLowerCase()),
        );

        target.innerHTML = list.length
            ? list
                  .map(
                      (c) => `
                <div class="community-conversation-item${state.activeConversation?.id === c.id ? " is-active" : ""}">
                    ${avatar(c.student)}
                    <span class="community-conversation-copy">
                        <button type="button" class="community-conversation-name" data-view-profile="${escapeHtml(c.student.username)}" data-view-profile-id="${escapeHtml(c.student.userId)}" data-view-profile-name="${escapeHtml(c.student.displayName)}">${escapeHtml(c.student.displayName)}</button>
                        <button type="button" class="community-conversation-open" data-open-conversation="${c.id}">
                            <small>${escapeHtml(c.lastMessage || "Start a conversation")}</small>
                            <span class="community-conversation-end">
                                <time>${escapeHtml(dateLabel(c.lastMessageAt))}</time>
                                ${c.unreadCount ? `<i>${c.unreadCount}</i>` : ""}
                            </span>
                        </button>
                    </span>
                </div>
            `,
                  )
                  .join("")
            : `<p class="community-inline-empty">No conversations yet. Connect with a student first.</p>`;
        hydrateAvatars(target);
    }

    function renderNotifications() {
        const list = select("[data-notifications]");

        list.innerHTML = state.notifications.length
            ? state.notifications
                  .map(
                      (n) => `
                <button class="community-notification${n.read ? "" : " is-unread"}" data-notification-read="${n.id}">
                    <span class="community-notification-icon">${n.type === "MESSAGE" ? "✉" : "↗"}</span>
                    <span>
                        <b>${escapeHtml(n.actorDisplayName || "Community")}</b>
                        <small>${escapeHtml(n.message)}</small>
                    </span>
                    <time>${escapeHtml(dateLabel(n.createdAt))}</time>
                </button>
            `,
                  )
                  .join("")
            : `
                <div class="community-empty-state">
                    <span>♧</span>
                    <h3>You’re all caught up</h3>
                    <p>New requests and messages will show here.</p>
                </div>
            `;
    }

    function showProfile(person) {
        const dialog = select("[data-profile-dialog]");
        const rel = relationshipFor(person.userId);

        const action =
            rel.kind === "friend"
                ? `<button class="community-button community-button-primary" data-message-user="${person.userId}">Message →</button>`
                : rel.kind === "incoming"
                  ? `<button class="community-button community-button-primary" data-accept-request="${rel.item.id}">Accept request</button>`
                  : rel.kind === "outgoing"
                    ? `<button class="community-small-button" disabled>Request sent</button>`
                    : `<button class="community-button community-button-primary" data-add-friend="${person.userId}">Add friend ＋</button>`;

        select("[data-profile-detail]").innerHTML = `
            <div class="community-profile-cover"></div>
            <div class="community-profile-body">
                ${avatar(person, true)}
                <span class="community-kicker">STUDENT PROFILE</span>
                <h2 id="community-profile-dialog-title"><button type="button" class="community-chat-author" data-view-profile="${escapeHtml(person.username)}" data-view-profile-id="${escapeHtml(person.userId)}" data-view-profile-name="${escapeHtml(person.displayName)}">${escapeHtml(person.displayName)}</button></h2>
                <p class="community-profile-handle"><button type="button" class="community-chat-author" data-view-profile="${escapeHtml(person.username)}" data-view-profile-id="${escapeHtml(person.userId)}" data-view-profile-name="${escapeHtml(person.displayName)}">@${escapeHtml(person.username)}${person.online ? " · Online" : ""}</button></p>

                ${
                    person.bio
                        ? `<p class="community-profile-bio">${escapeHtml(person.bio)}</p>`
                        : ""
                }

                <div class="community-profile-details">
                    ${
                        person.course
                            ? `<span>Course<strong>${escapeHtml(person.course)}</strong></span>`
                            : ""
                    }
                    ${
                        person.university
                            ? `<span>University<strong>${escapeHtml(person.university)}</strong></span>`
                            : ""
                    }
                    ${
                        person.country
                            ? `<span>Country / region<strong>${escapeHtml(person.country)}</strong></span>`
                            : ""
                    }
                </div>

                ${
                    (person.interests || []).length
                        ? `<div class="community-interest-list">${person.interests.map((i) => `<span class="community-interest-tag">${escapeHtml(i)}</span>`).join("")}</div>`
                        : ""
                }

                <div class="community-profile-actions">
                    ${action}
                    <button class="community-small-button" data-report-user="${person.userId}">Report</button>
                    <button class="community-small-button is-danger" data-block-user="${person.userId}">Block</button>
                </div>
            </div>
        `;
        hydrateAvatars(select("[data-profile-detail]"));

        dialog.showModal();
    }

    function renderChat() {
        const target = select("[data-chat-window]");
        const shell = select(".community-chat-shell");
        shell?.classList.toggle("has-active-conversation", Boolean(state.activeConversation));

        if (!state.activeConversation) {
            target.innerHTML = `
                <div class="community-chat-empty">
                    <span>✉</span>
                    <h3>Your conversations start here</h3>
                    <p>Choose a friend to open a private chat.</p>
                    <button class="community-button community-button-glass" data-community-tab-link="friends">View my friends →</button>
                </div>
            `;
            return;
        }

        const c = state.activeConversation;
        const previousList = select("[data-message-list]");
        const previousHeight = previousList?.scrollHeight || 0;
        const previousTop = previousList?.scrollTop || 0;

        const nearBottom =
            !previousList || previousHeight - previousTop - previousList.clientHeight < 100;

        target.innerHTML = `
            <header class="community-chat-header">
                <button class="community-icon-button community-chat-back" type="button" data-back-conversations aria-label="Back to conversations">←</button>
                ${avatar(c.student)}
                <span>
                    <button type="button" class="community-chat-author" data-view-profile="${escapeHtml(c.student.username)}" data-view-profile-id="${escapeHtml(c.student.userId)}" data-view-profile-name="${escapeHtml(c.student.displayName)}">${escapeHtml(c.student.displayName)}</button>
                    <small>${c.student.online ? "Online now" : "Private conversation"}</small>
                </span>
                <button class="community-icon-button" data-view-profile="${escapeHtml(c.student.username)}" aria-label="View student profile">↗</button>
            </header>

            <div class="community-message-list" data-message-list aria-live="polite">
                ${
                    state.hasOlderMessages
                        ? `<button class="community-load-older" data-load-older>Load earlier messages</button>`
                        : ""
                }

                ${
                    state.messages.length
                        ? state.messages
                              .map((m) => {
                                  const own = Number(m.senderId) === Number(state.profile.userId);
                                  const person = own
                                      ? {
                                            userId: state.profile.userId,
                                            username: "me",
                                            displayName: state.profile.displayName,
                                        }
                                      : c.student;
                                  return `
                        <div class="community-message-row${own ? " is-outgoing" : ""}" data-message-id="${m.id}">
                            ${avatar(person)}
                            <article class="community-message${own ? " is-outgoing" : " is-incoming"}">
                                <p>${escapeHtml(m.content)}</p>
                                <time>${escapeHtml(dateLabel(m.createdAt))}${own && m.readAt ? " · Read" : ""}</time>
                            </article>
                        </div>
                        `;
                              })
                              .join("")
                        : `
                        <div class="community-chat-empty">
                            <span>✧</span>
                            <h3>Say hello</h3>
                            <p>Your conversation is private to you and ${escapeHtml(c.student.displayName)}.</p>
                        </div>
                    `
                }
            </div>

            <form class="community-message-form" data-send-message>
                <label>
                    <span class="visually-hidden">Write a message</span>
                    <textarea name="content" rows="1" maxlength="4000" placeholder="Write a message… Shift+Enter for a new line" required></textarea>
                </label>
                <button type="submit" aria-label="Send message">➤</button>
            </form>
        `;
        hydrateAvatars(target);

        const list = select("[data-message-list]");

        if (nearBottom) {
            list.scrollTop = list.scrollHeight;
        } else {
            list.scrollTop = previousTop;
        }
    }

    function setTab(name) {
        if (
            name !== "community-chat" &&
            name !== "feed" &&
            !requireStudentAccess()
        ) return false;

        root.querySelectorAll("[data-community-tab]").forEach((button) => {
            const active = button.dataset.communityTab === name;

            button.classList.toggle("is-active", active);
            button.setAttribute("aria-current", active ? "page" : "false");
        });

        root.querySelectorAll("[data-panel]").forEach((panel) => {
            const active = panel.dataset.panel === name;

            panel.classList.toggle("is-active", active);
            panel.hidden = !active;
        });

        if (name === "messages") renderChat();
        return true;
    }

    document.querySelector(".community-page-footer")?.addEventListener("click", (event) => {
        const link = event.target.closest("[data-community-tab-link]");
        if (!link) return;
        event.preventDefault();
        if (!setTab(link.dataset.communityTabLink)) return;
        if (link.dataset.communityTabLink === "community-chat" && !state.communityMessages.length) {
            state.communityChatOpened = true;
            loadCommunityMessages();
        }
        root.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    async function refreshMessages() {
        if (
            !isCommunityStudent ||
            !state.activeConversation ||
            !select('[data-panel="messages"]').classList.contains("is-active")
        ) {
            return;
        }

        const lastId = state.messages.at(-1)?.id || 0;

        const fresh = await api.messages(state.activeConversation.id, lastId);

        if (fresh.length) {
            const known = new Set(state.messages.map((m) => m.id));

            state.messages.push(...fresh.filter((m) => !known.has(m.id)));

            state.activeConversation.unreadCount = 0;

            renderChat();
            await loadLists();
        }
    }

    function readFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("Could not read that image."));

            reader.readAsDataURL(file);
        });
    }

    async function prepareChatImage(file) {
        if (!file || !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
            throw new Error("Choose a PNG, JPEG, WebP, or GIF image.");
        }

        if (file.size > 8 * 1024 * 1024) {
            throw new Error("Choose an image smaller than 8 MB.");
        }

        let data = await readFileAsDataUrl(file);

        if (data.length <= 560000) return data;

        if (file.type === "image/gif") {
            throw new Error("This GIF is too large. Choose a GIF smaller than 450 KB.");
        }

        const image = new Image();
        image.src = data;

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error("Could not open that image."));
        });

        const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));

        const canvas = document.createElement("canvas");

        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);

        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);

        data = canvas.toDataURL("image/jpeg", 0.72);

        if (data.length > 560000) {
            throw new Error("That image is still too large. Choose a smaller image.");
        }

        return data;
    }

    const chatImageInput = select("[data-chat-image]");

    chatImageInput.addEventListener("change", async () => {
        const file = chatImageInput.files?.[0];
        if (!file) return;

        try {
            state.chatImageData = await prepareChatImage(file);

            select("[data-chat-image-name]").textContent = file.name;

            select("[data-chat-image-preview]").innerHTML = `
                <img src="${state.chatImageData}" alt="Selected image preview">
                <button type="button" data-chat-image-clear aria-label="Remove attached image">×</button>
            `;

            select("[data-chat-image-preview]").hidden = false;
        } catch (error) {
            toast(error.message, true);
            chatImageInput.value = "";
        }
    });

    select("[data-chat-emoji-toggle]").addEventListener("click", () => {
        const menu = select("[data-chat-emoji-menu]");
        menu.hidden = !menu.hidden;
    });

    select("[data-chat-emoji-menu]").addEventListener("click", (event) => {
        const button = event.target.closest("[data-chat-emoji]");
        if (!button) return;

        const textarea = select("[data-community-chat-form] textarea");

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        textarea.setRangeText(button.dataset.chatEmoji, start, end, "end");

        textarea.focus();
        select("[data-chat-emoji-menu]").hidden = true;
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".community-group-emoji-wrap")) {
            select("[data-chat-emoji-menu]").hidden = true;
        }
    });

    root.addEventListener("click", async (event) => {
        const protectedAction = event.target.closest(
            "[data-community-react], [data-community-delete], [data-community-report], " +
                "[data-add-friend], [data-accept-request], [data-reject-request], " +
                "[data-cancel-request], [data-remove-friend], [data-message-user], " +
                "[data-open-conversation], [data-view-profile], [data-view-profile-id], " +
                "[data-block-user], [data-report-user], [data-notification-read], " +
                "[data-mark-all-read], [data-my-avatar]",
        );
        if (protectedAction && !isCommunityStudent) {
            event.preventDefault();
            requireStudentAccess();
            return;
        }

        const backToConversations = event.target.closest("[data-back-conversations]");

        if (backToConversations) {
            state.activeConversation = null;
            state.messages = [];
            state.hasOlderMessages = false;
            renderConversations();
            renderChat();
            return;
        }

        // NEW: toggle the six reaction emojis
        const reactionToggle = event.target.closest("[data-community-reaction-toggle]");

        if (reactionToggle) {
            const actions = reactionToggle.closest(".community-group-message-actions");

            const panel = actions?.querySelector(".community-group-reactions");

            if (!panel) return;

            const isOpening = panel.classList.contains("is-collapsed");

            panel.classList.toggle("is-collapsed", !isOpening);

            reactionToggle.setAttribute("aria-expanded", String(isOpening));

            reactionToggle.setAttribute(
                "aria-label",
                isOpening ? "Hide reactions" : "Show reactions",
            );

            return;
        }

        const clearImage = event.target.closest("[data-chat-image-clear]");

        if (clearImage) {
            state.chatImageData = null;
            chatImageInput.value = "";

            select("[data-chat-image-name]").textContent = "";
            select("[data-chat-image-preview]").hidden = true;

            return;
        }

        // Existing reaction API handler
        const reaction = event.target.closest("[data-community-react]");

        if (
            reaction &&
            (await run(async () => {
                const updated = await api.reactToCommunityChatMessage(
                    Number(reaction.dataset.communityReact),
                    reaction.dataset.reactionEmoji,
                );

                state.communityMessages = state.communityMessages.map((item) =>
                    item.id === updated.id ? updated : item,
                );

                renderCommunityMessages({
                    keepPosition: true,
                });
            }))
        ) {
            return;
        }

        const deleteMessage = event.target.closest("[data-community-delete]");

        if (deleteMessage && confirm("Delete this message for everyone?")) {
            if (
                await run(
                    () =>
                        api.deleteCommunityChatMessage(
                            Number(deleteMessage.dataset.communityDelete),
                        ),
                    "Message deleted.",
                )
            ) {
                state.communityMessages = state.communityMessages.filter(
                    (item) => item.id !== Number(deleteMessage.dataset.communityDelete),
                );

                renderCommunityMessages({
                    keepPosition: true,
                });
            }

            return;
        }

        const reportMessage = event.target.closest("[data-community-report]");

        if (reportMessage) {
            const reason = prompt("Why are you reporting this message?");

            if (reason?.trim()) {
                await run(
                    () =>
                        api.reportCommunityChatMessage(
                            Number(reportMessage.dataset.communityReport),
                            reason.trim(),
                        ),
                    "Message reported to the moderation team.",
                );
            }

            return;
        }

        const retryGroup = event.target.closest("[data-community-chat-retry]");

        if (retryGroup) {
            state.communityChatOpened = true;
            await loadCommunityMessages();
            return;
        }

        const olderGroup = event.target.closest("[data-community-chat-older]");

        if (olderGroup && state.communityMessages.length) {
            olderGroup.disabled = true;

            await loadCommunityMessages({
                beforeId: state.communityMessages[0].id,
            });

            return;
        }

        const tab = event.target.closest("[data-community-tab], [data-community-tab-link]");

        if (tab) {
            const name = tab.dataset.communityTab || tab.dataset.communityTabLink;

            if (!setTab(name)) return;

            if (name === "community-chat" && !state.communityChatOpened) {
                state.communityChatOpened = true;
                await loadCommunityMessages();
            }
           if (isCommunityStudent && name !== "community-chat" && !state.profile) {
                try {
                    await loadProfile();

                    await Promise.allSettled([loadLists(), loadDiscovery()]);

                    api.heartbeat().catch(() => {});
                } catch (error) {
                    toast(
                        error.message ||
                            "Could not load your profile. Check the backend and database.",
                        true,
                    );

                    if (name === "discover") {
                        select("[data-student-results]").innerHTML = `
                <div class="community-empty-state is-error">
                    <h3>Student discovery is unavailable</h3>
                    <p>${escapeHtml(error.message || "Please try again.")}</p>
                </div>
            `;
                    }
                }
            }

            return;
        }

        const add = event.target.closest("[data-add-friend]");

        if (
            add &&
            (await run(
                () => api.sendRequest(Number(add.dataset.addFriend)),
                "Friend request sent.",
            ))
        ) {
            await loadLists();
            await loadDiscovery();
            return;
        }

        const accept = event.target.closest("[data-accept-request]");

        if (
            accept &&
            (await run(
                () => api.respond(Number(accept.dataset.acceptRequest), "accept"),
                "You’re connected.",
            ))
        ) {
            await loadLists();
            await loadDiscovery();
            return;
        }

        const reject = event.target.closest("[data-reject-request]");

        if (
            reject &&
            (await run(
                () => api.respond(Number(reject.dataset.rejectRequest), "reject"),
                "Request declined.",
            ))
        ) {
            await loadLists();
            return;
        }

        const cancel = event.target.closest("[data-cancel-request]");

        if (
            cancel &&
            (await run(
                () => api.respond(Number(cancel.dataset.cancelRequest), "cancel"),
                "Request cancelled.",
            ))
        ) {
            await loadLists();
            await loadDiscovery();
            return;
        }

        const remove = event.target.closest("[data-remove-friend]");

        if (remove && confirm("Remove this student from your friends?")) {
            if (
                await run(
                    () => api.removeFriend(Number(remove.dataset.removeFriend)),
                    "Connection removed.",
                )
            ) {
                await loadLists();
            }

            return;
        }

        const message = event.target.closest("[data-message-user]");

        if (message) {
            if (
                await run(async () => {
                    state.activeConversation = await api.openConversation(
                        Number(message.dataset.messageUser),
                    );

                    state.messages = await api.messages(state.activeConversation.id);

                    state.hasOlderMessages = state.messages.length >= 60;

                    setTab("messages");
                    renderChat();
                }, "")
            ) {
                await loadLists();
            }

            return;
        }

        const open = event.target.closest("[data-open-conversation]");

        if (open) {
            const id = Number(open.dataset.openConversation);

            state.activeConversation = state.conversations.find((c) => c.id === id);

            state.messages = [];

            if (
                await run(async () => {
                    state.messages = await api.messages(id);
                    state.hasOlderMessages = state.messages.length >= 60;

                    setTab("messages");
                    renderConversations();
                    renderChat();
                }, "")
            ) {
                await loadLists();
            }

            return;
        }

        const view = event.target.closest("[data-view-profile], [data-view-profile-id]");

        if (view) {
            const username =
                view.dataset.viewProfile ||
                (await resolveUserNameById(
                    view.dataset.viewProfileId,
                    view.dataset.viewProfileName,
                ));
            const cached = [
                ...state.students,
                ...state.friends.map((x) => x.student),
                ...state.incoming.map((x) => x.student),
                ...state.outgoing.map((x) => x.student),
                ...state.conversations.map((x) => x.student),
            ].find(
                (p) =>
                    (username && p.username === username) ||
                    (view.dataset.viewProfileId &&
                        String(p.userId) === String(view.dataset.viewProfileId)),
            );

            if (cached) {
                showProfile(cached);
            } else if (username) {
                await run(async () => {
                    showProfile(await api.profile(username));
                }, "");
            }

            return;
        }

        const older = event.target.closest("[data-load-older]");

        if (older && state.activeConversation && state.messages.length) {
            const list = select("[data-message-list]");
            const previousHeight = list.scrollHeight;
            const previousTop = list.scrollTop;

            older.disabled = true;

            let earlier = [];

            const loaded = await run(async () => {
                earlier = await api.messages(
                    state.activeConversation.id,
                    null,
                    state.messages[0].id,
                );
            });

            if (loaded) {
                state.hasOlderMessages = earlier.length >= 60;

                state.messages = [...earlier, ...state.messages];

                renderChat();

                const nextList = select("[data-message-list]");

                nextList.scrollTop = nextList.scrollHeight - previousHeight + previousTop;
            } else {
                older.disabled = false;
            }

            return;
        }

        const block = event.target.closest("[data-block-user]");

        if (
            block &&
            confirm("Block this student? They will no longer be able to connect or message you.")
        ) {
            if (await run(() => api.block(Number(block.dataset.blockUser)), "Student blocked.")) {
                select("[data-profile-dialog]").close();

                await loadLists();
                await loadDiscovery();
            }

            return;
        }

        const report = event.target.closest("[data-report-user]");

        if (report) {
            const reason = prompt(
                "Tell us why you are reporting this " +
                    "profile (do not include private contact " +
                    "details):",
            );

            if (
                reason &&
                (await run(
                    () => api.report(Number(report.dataset.reportUser), reason),
                    "Report sent to the moderation queue.",
                ))
            ) {
                select("[data-profile-dialog]").close();
            }

            return;
        }

        const read = event.target.closest("[data-notification-read]");

        if (read) {
            await run(() => api.markRead(Number(read.dataset.notificationRead)));

            await loadLists();
            return;
        }
    });

    // PROFILE, SEARCH, AND PAGINATION

    select("[data-profile-close]").addEventListener("click", () =>
        select("[data-profile-dialog]").close(),
    );

    select("[data-profile-dialog]").addEventListener("click", (event) => {
        if (event.target === select("[data-profile-dialog]")) {
            select("[data-profile-dialog]").close();
        }
    });

    select(".community-search-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!requireStudentAccess()) return;

        state.page = 0;

        state.filters = Object.fromEntries(new FormData(event.currentTarget).entries());

        await run(() => loadDiscovery());
    });

    select("[data-page-prev]").addEventListener("click", async () => {
        if (!requireStudentAccess()) return;
        state.page = Math.max(0, state.page - 1);
        await run(() => loadDiscovery());
    });

    select("[data-page-next]").addEventListener("click", async () => {
        if (!requireStudentAccess()) return;
        if (state.page + 1 < state.totalPages) {
            state.page += 1;
        }

        await run(() => loadDiscovery());
    });

    select("[data-conversation-search]").addEventListener("input", (event) =>
        renderConversations(event.target.value),
    );

    select("[data-mark-all-read]").addEventListener("click", async () => {
        if (!requireStudentAccess()) return;
        if (await run(() => api.markAllRead(), "Notifications marked as read.")) {
            await loadLists();
        }
    });

    select("[data-profile-form]").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!requireStudentAccess()) return;

        const form = event.currentTarget;
        const feedback = select(".community-form-feedback");

        const payload = {
            username: form.elements.username.value,
            bio: form.elements.bio.value,
            university: form.elements.university.value,
            course: form.elements.course.value,
            country: form.elements.country.value,
            interests: form.elements.interests.value,
            discoverable: form.elements.discoverable.checked,
            showOnline: form.elements.showOnline.checked,
        };

        try {
            state.profile = await api.updateProfile(payload);

            feedback.textContent = "Profile saved.";
            feedback.classList.add("is-success");

            select("[data-my-course]").textContent =
                state.profile.course ||
                (state.profile.discoverable
                    ? "Discoverable student"
                    : "Profile hidden from discovery");

            await loadDiscovery();
        } catch (error) {
            feedback.textContent = error.message;
            feedback.classList.remove("is-success");
        }
    });

    select("[data-community-chat-form]").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!requireStudentAccess()) return;

        const form = event.currentTarget;
        const textarea = form.elements.content;
        const content = textarea.value.trim();

        if (!content && !state.chatImageData) return;

        const send = form.querySelector('button[type="submit"]');

        send.disabled = true;

        try {
            const message = await api.sendCommunityChatMessage(content, state.chatImageData);

            state.communityMessages.push(message);

            state.chatImageData = null;
            chatImageInput.value = "";

            select("[data-chat-image-name]").textContent = "";
            select("[data-chat-image-preview]").hidden = true;

            renderCommunityMessages();

            textarea.value = "";
            textarea.focus();
        } catch (error) {
            toast(error.message || "Message could not be sent. Please try again.", true);
        } finally {
            send.disabled = false;
        }
    });

    select("[data-community-chat-form]").addEventListener("keydown", (event) => {
        if (event.target.matches("textarea") && event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.target.closest("form").requestSubmit();
        }
    });

    select("[data-chat-window]").addEventListener("submit", async (event) => {
        if (!event.target.matches("[data-send-message]")) {
            return;
        }

        event.preventDefault();
        if (!requireStudentAccess()) return;

        const textarea = event.target.elements.content;
        const content = textarea.value.trim();

        if (!content || !state.activeConversation) return;

        const button = event.target.querySelector("button");
        button.disabled = true;

        try {
            const sent = await api.sendMessage(state.activeConversation.id, content);

            state.messages.push(sent);

            renderChat();
            await loadLists();
        } catch (error) {
            toast(error.message, true);
        } finally {
            const next = select("[data-send-message] textarea");

            if (next) next.focus();

            const send = select("[data-send-message] button");

            if (send) send.disabled = false;
        }
    });

    select("[data-chat-window]").addEventListener("keydown", (event) => {
        if (
            event.target.matches("[data-send-message] textarea") &&
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();
            event.target.closest("form").requestSubmit();
        }
    });

    async function start() {
        const user = isCommunityStudent ? signedInUser || {} : {};

        if (isCommunityStudent && user.fullName) {
            select("[data-my-name]").textContent = user.fullName;
            refreshCommunityAvatar(select("[data-my-avatar]"), {
                ...user,
                displayName: user.fullName,
                username: "me",
            });

            select("[data-community-chat-user-name]").textContent = user.fullName;
            select("[data-my-course]").textContent = "Community member";
        } else {
            select("[data-my-name]").textContent = "Guest visitor";
            select("[data-my-course]").textContent = hasLoginToken
                ? "Student account required"
                : "Public community access";
            select("[data-community-chat-user-name]").textContent = hasLoginToken
                ? "Read-only access"
                : "Guest visitor";
        }

        select("[data-community-chat-form]").hidden = !isCommunityStudent;
        select("[data-community-chat-signin]").hidden = isCommunityStudent;

        updateCounts();

        // The Global Feed is the first screen for both guests and Student members.
        // Clicking the tab triggers the feed module's normal initial public/private load.
        select('[data-community-tab="feed"]')?.click();

        // Load the public chat preview automatically; guests receive read-only messages,
        // while authenticated Student accounts use the member chat endpoint.
        state.communityChatOpened = true;
        await loadCommunityMessages();

        state.timer = window.setInterval(async () => {
            await refreshCommunityMessages();

            if (state.profile) {
                api.heartbeat().catch(() => {});

                try {
                    await refreshMessages();
                    await loadLists();
                } catch {
                    // Preserve the chat if private tools are temporarily unavailable.
                }
            }
        }, 10000);
    }

    window.addEventListener("pagehide", () => clearInterval(state.timer), { once: true });
// Global Feed is available to guests and logged-in students.
initCommunityFeed(root);

// Private profile features remain Student-only.
if (isCommunityStudent) {
    initCommunityProfile(root);
}
    start();
}

export default initCommunityPage;
