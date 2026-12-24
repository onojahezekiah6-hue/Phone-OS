import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
    createUserWithEmailAndPassword,
    deleteUser,
    getAuth,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    limit,
    onSnapshot,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    where
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = firebaseConfig.apiKey !== "PASTE_FIREBASE_WEB_API_KEY"
    && firebaseConfig.projectId !== "PASTE_PROJECT_ID"
    && firebaseConfig.appId !== "PASTE_FIREBASE_APP_ID";

const app = configured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;

const welcomeView = document.querySelector("#welcome-view");
const messagesView = document.querySelector("#messages-view");
const threadView = document.querySelector("#thread-view");
const createTab = document.querySelector("#create-tab");
const signinTab = document.querySelector("#signin-tab");
const accountForm = document.querySelector("#account-form");
const generatedIdWrap = document.querySelector("#generated-id-wrap");
const generatedIdLabel = document.querySelector("#generated-id");
const idInput = document.querySelector("#user-id");
const passwordInput = document.querySelector("#password");
const passwordNote = document.querySelector("#password-note");
const accountSubmit = document.querySelector("#account-submit");
const accountMessage = document.querySelector("#account-message");
const inboxMessage = document.querySelector("#inbox-message");
const threadStatus = document.querySelector("#thread-status");
const myIdLabel = document.querySelector("#my-id");
const conversationList = document.querySelector("#conversation-list");
const threadPerson = document.querySelector("#thread-person");
const threadMessages = document.querySelector("#thread-messages");
const composeDialog = document.querySelector("#compose-dialog");
const composeStatus = document.querySelector("#compose-status");
const composeForm = document.querySelector("#compose-form");
const recipientInput = document.querySelector("#recipient-id");
const firstMessageInput = document.querySelector("#first-message");
const replyForm = document.querySelector("#reply-form");
const replyInput = document.querySelector("#reply-text");

let createMode = true;
let accountId = null;
let activePartnerId = null;
let inboxStops = [];
let threadStops = [];
let accountBusy = false;

function showStatus(element, text, success = false) {
    element.textContent = text;
    element.classList.toggle("success", success);
}

function randomId() {
    return String(Math.floor(1000 + Math.random() * 9000));
}

function setGeneratedId() {
    const id = randomId();
    generatedIdLabel.textContent = id;
    idInput.value = id;
}

function authEmailForId(id) {
    return `user-${id}@phoneos.messages.app`;
}

function setMode(create) {
    createMode = create;
    createTab.classList.toggle("active", create);
    signinTab.classList.toggle("active", !create);
    createTab.setAttribute("aria-selected", String(create));
    signinTab.setAttribute("aria-selected", String(!create));
    generatedIdWrap.classList.toggle("hidden", !create);
    idInput.value = create ? generatedIdLabel.textContent : "";
    idInput.autocomplete = "username";
    passwordInput.autocomplete = create ? "new-password" : "current-password";
    passwordInput.value = "";
    passwordInput.minLength = create ? 8 : 1;
    passwordNote.textContent = create
        ? "Keep this private. You need it to sign in on another device."
        : "Use the private password you chose when you created your ID.";
    showStatus(accountMessage, "");
    setBusy(false);
}

function friendlyAuthError(error) {
    const messages = {
        "auth/email-already-in-use": "That ID is already in use. Generate a new one and try again.",
        "auth/invalid-credential": "That ID and password don’t match. Check them and try again.",
        "auth/invalid-email": "That ID could not be used. Try generating another four digit ID.",
        "auth/weak-password": "Choose a password with at least 8 characters.",
        "auth/network-request-failed": "Couldn’t reach Firebase. Check your internet connection.",
        "auth/too-many-requests": "Too many attempts. Wait a little and try again."
    };
    return messages[error?.code] || "Something went wrong. Please try again.";
}

function setBusy(busy) {
    accountBusy = busy;
    accountSubmit.disabled = busy || !configured;
    createTab.disabled = busy || !configured;
    signinTab.disabled = busy || !configured;
    accountSubmit.innerHTML = busy
        ? "Please wait…"
        : createMode
            ? 'Create my Messages ID <span>→</span>'
            : 'Open my inbox <span>→</span>';
}

async function createAccount(id, password) {
    const result = await createUserWithEmailAndPassword(auth, authEmailForId(id), password);
    const profileRef = doc(db, "messageIds", id);
    try {
        await runTransaction(db, async transaction => {
            const existing = await transaction.get(profileRef);
            if (existing.exists()) throw new Error("ID_ALREADY_TAKEN");
            transaction.set(profileRef, {
                uid: result.user.uid,
                createdAt: serverTimestamp()
            });
        });
    } catch (error) {
        await deleteUser(result.user).catch(() => {});
        if (error.message === "ID_ALREADY_TAKEN") {
            throw { code: "auth/email-already-in-use" };
        }
        throw error;
    }
    return { user: result.user, id };
}

async function findOwnId(user) {
    const profiles = await getDocs(query(
        collection(db, "messageIds"),
        where("uid", "==", user.uid),
        limit(1)
    ));
    return profiles.empty ? null : profiles.docs[0].id;
}

async function handleAccountSubmit(event) {
    event.preventDefault();
    if (accountBusy) return;
    if (!configured) {
        showStatus(accountMessage, "Connect Firebase first. Follow README-Messages.md.");
        return;
    }
    const id = idInput.value.trim();
    const password = passwordInput.value;
    if (!/^\d{4}$/.test(id)) {
        showStatus(accountMessage, "Enter a four digit ID.");
        return;
    }
    if (createMode && password.length < 8) {
        showStatus(accountMessage, "Choose a private password with at least 8 characters.");
        return;
    }

    setBusy(true);
    showStatus(accountMessage, "");
    try {
        const account = createMode
            ? await createAccount(id, password)
            : { user: (await signInWithEmailAndPassword(auth, authEmailForId(id), password)).user, id };
        accountId = account.id;
        passwordInput.value = "";
        showInbox(accountId);
        startInboxListeners(account.user.uid);
    } catch (error) {
        if (!createMode && error.code === "auth/user-not-found") {
            showStatus(accountMessage, "We couldn’t find that ID. Check the number or create an ID first.");
        } else {
            showStatus(accountMessage, friendlyAuthError(error));
        }
    } finally {
        setBusy(false);
    }
}

function messageDate(value) {
    if (!value) return "";
    const date = value.toDate ? value.toDate() : new Date(value);
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function showInbox(id) {
    accountId = id;
    myIdLabel.textContent = id;
    welcomeView.classList.add("hidden");
    threadView.classList.add("hidden");
    messagesView.classList.remove("hidden");
}

function cleanInboxListeners() {
    inboxStops.forEach(stop => stop());
    inboxStops = [];
}

function cleanThreadListeners() {
    threadStops.forEach(stop => stop());
    threadStops = [];
}

function startInboxListeners(uid) {
    cleanInboxListeners();
    const receivedQuery = query(
        collection(db, "messages"),
        where("receiverUid", "==", uid),
        orderBy("createdAt", "desc"),
        limit(100)
    );
    const sentQuery = query(
        collection(db, "messages"),
        where("senderUid", "==", uid),
        orderBy("createdAt", "desc"),
        limit(100)
    );
    const allMessages = new Map();
    const refresh = () => renderInbox([...allMessages.values()]);
    for (const messageQuery of [receivedQuery, sentQuery]) {
        const stop = onSnapshot(messageQuery, snapshot => {
            snapshot.docChanges().forEach(change => {
                if (change.type === "removed") allMessages.delete(change.doc.id);
                else allMessages.set(change.doc.id, { ...change.doc.data(), id: change.doc.id });
            });
            refresh();
        }, error => {
            showStatus(inboxMessage, "Inbox couldn’t load. Check your Firebase rules.");
            console.error(error);
        });
        inboxStops.push(stop);
    }
}

function renderInbox(messages) {
    const latestByPerson = new Map();
    messages.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    for (const message of messages) {
        const personId = message.senderUid === auth.currentUser.uid
            ? message.receiverId
            : message.senderId;
        if (!latestByPerson.has(personId)) latestByPerson.set(personId, message);
    }
    conversationList.replaceChildren();
    if (!latestByPerson.size) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = "Your inbox is ready. Send your first message.";
        conversationList.append(empty);
        return;
    }
    for (const [personId, message] of latestByPerson) {
        const button = document.createElement("button");
        button.className = "conversation";
        button.type = "button";
        const avatar = document.createElement("span");
        avatar.className = "avatar";
        avatar.textContent = "●";
        const copy = document.createElement("span");
        copy.className = "conversation-copy";
        const title = document.createElement("span");
        title.className = "conversation-title";
        const id = document.createElement("span");
        id.textContent = `ID ${personId}`;
        const time = document.createElement("time");
        time.textContent = messageDate(message.createdAt);
        title.append(id, time);
        const preview = document.createElement("span");
        preview.className = "conversation-preview";
        preview.textContent = message.text;
        copy.append(title, preview);
        button.append(avatar, copy);
        button.addEventListener("click", () => openThread(personId));
        conversationList.append(button);
    }
}

function openThread(partnerId) {
    cleanThreadListeners();
    activePartnerId = partnerId;
    threadPerson.textContent = `ID ${partnerId}`;
    messagesView.classList.add("hidden");
    threadView.classList.remove("hidden");
    threadMessages.replaceChildren();
    showStatus(threadStatus, "");

    const allMessages = new Map();
    const refresh = () => renderThread([...allMessages.values()]);
    const messageCollection = collection(db, "messages");
    const directions = [
        [where("senderUid", "==", auth.currentUser.uid), where("receiverId", "==", partnerId)],
        [where("senderId", "==", partnerId), where("receiverUid", "==", auth.currentUser.uid)]
    ];
    for (const filters of directions) {
        const conversationQuery = query(messageCollection, ...filters, limit(100));
        const stop = onSnapshot(conversationQuery, snapshot => {
            snapshot.docChanges().forEach(change => {
                if (change.type === "removed") allMessages.delete(change.doc.id);
                else allMessages.set(change.doc.id, { ...change.doc.data(), id: change.doc.id });
            });
            refresh();
        }, error => {
            showStatus(threadStatus, "This conversation couldn’t load. Check your Firebase rules.");
            console.error(error);
        });
        threadStops.push(stop);
    }
}

function renderThread(messages) {
    messages.sort((a, b) => (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0));
    threadMessages.replaceChildren();
    for (const message of messages) {
        const bubble = document.createElement("article");
        bubble.className = "message-bubble";
        if (message.senderUid === auth.currentUser.uid) bubble.classList.add("mine");
        const text = document.createElement("div");
        text.textContent = message.text;
        const time = document.createElement("time");
        time.className = "message-time";
        time.textContent = messageDate(message.createdAt);
        bubble.append(text, time);
        threadMessages.append(bubble);
    }
    threadMessages.scrollTop = threadMessages.scrollHeight;
}

async function sendMessage(recipientId, text) {
    if (!/^\d{4}$/.test(recipientId)) throw new Error("Enter a four digit recipient ID.");
    if (recipientId === accountId) throw new Error("Choose another person’s ID.");
    const recipient = await getDoc(doc(db, "messageIds", recipientId));
    if (!recipient.exists()) throw new Error("We couldn’t find that ID. Check it with your friend.");
    await addDoc(collection(db, "messages"), {
        senderId: accountId,
        senderUid: auth.currentUser.uid,
        receiverId: recipientId,
        receiverUid: recipient.data().uid,
        text: text.trim(),
        createdAt: serverTimestamp()
    });
}

function enterExistingAccount() {
    void signOut(auth);
    cleanInboxListeners();
    cleanThreadListeners();
    accountId = null;
    activePartnerId = null;
    messagesView.classList.add("hidden");
    threadView.classList.add("hidden");
    welcomeView.classList.remove("hidden");
    setMode(false);
    showStatus(accountMessage, "");
}

createTab.addEventListener("click", () => {
    setGeneratedId();
    setMode(true);
});
signinTab.addEventListener("click", () => setMode(false));
document.querySelector("#refresh-id").addEventListener("click", setGeneratedId);
accountForm.addEventListener("submit", handleAccountSubmit);
document.querySelector("#signout").addEventListener("click", enterExistingAccount);
document.querySelector("#compose").addEventListener("click", () => {
    composeForm.reset();
    showStatus(composeStatus, "");
    composeDialog.showModal();
    recipientInput.focus();
});
document.querySelector("#close-compose").addEventListener("click", () => composeDialog.close());
document.querySelector("#back-inbox").addEventListener("click", () => {
    cleanThreadListeners();
    threadView.classList.add("hidden");
    messagesView.classList.remove("hidden");
});

composeForm.addEventListener("submit", async event => {
    event.preventDefault();
    const recipientId = recipientInput.value.trim();
    const text = firstMessageInput.value.trim();
    if (!text) return;
    const button = document.querySelector("#send-first");
    button.disabled = true;
    showStatus(composeStatus, "");
    try {
        await sendMessage(recipientId, text);
        composeDialog.close();
        openThread(recipientId);
    } catch (error) {
        showStatus(composeStatus, error.message || "Message couldn’t be sent.");
    } finally {
        button.disabled = false;
    }
});

replyForm.addEventListener("submit", async event => {
    event.preventDefault();
    const text = replyInput.value.trim();
    if (!text || !activePartnerId) return;
    const button = replyForm.querySelector("button");
    button.disabled = true;
    showStatus(threadStatus, "");
    try {
        await sendMessage(activePartnerId, text);
        replyInput.value = "";
    } catch (error) {
        showStatus(threadStatus, error.message || "Message couldn’t be sent.");
    } finally {
        button.disabled = false;
    }
});

if (!configured) {
    accountSubmit.disabled = true;
    createTab.disabled = true;
    signinTab.disabled = true;
    showStatus(accountMessage, "Firebase is not connected yet. Add the web app settings to firebase-config.js.");
} else {
    onAuthStateChanged(auth, async user => {
        if (!user) return;
        try {
            const id = await findOwnId(user);
            if (!id) {
                await signOut(auth);
                return;
            }
            accountId = id;
            showInbox(id);
            startInboxListeners(user.uid);
        } catch (error) {
            showStatus(accountMessage, "Couldn’t open your inbox. Check your connection and Firebase rules.");
            console.error(error);
        }
    });
}

setGeneratedId();
