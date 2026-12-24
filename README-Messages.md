# Phone OS Messages setup

Messages uses Firebase Authentication and Cloud Firestore so an inbox can sync across devices. GitHub Pages serves the interface. Firebase stores accounts and messages.

## 1. Create a Firebase project

1. Open the [Firebase console](https://console.firebase.google.com/) and create a project.
2. Add a web app from the project overview. Copy its web configuration values into firebase-config.js.
3. In Authentication → Sign-in method, enable Email/Password.
4. In Firestore Database, create a database.

The app uses the four digit ID as its sign-in name. Firebase Auth stores that credential as an internal account. No real email is collected. Choose a private password of at least eight characters and remember it. There is no password recovery flow yet.

## 2. Publish the database rules

Open Firestore Database → Rules, replace the editor contents with firestore.rules, and publish. The rules let signed-in users read messages addressed to their account or sent by them. They validate both account IDs before accepting a message.

Never put Firebase Admin credentials, service account keys, or other private server keys in the website. The browser config in firebase-config.js is public by design, and the database rules provide the access checks.

## 3. Fill in the web configuration

Edit firebase-config.js with the values from Project settings → Your apps:

    export const firebaseConfig = {
        apiKey: "your-web-api-key",
        authDomain: "your-project-id.firebaseapp.com",
        projectId: "your-project-id",
        appId: "your-web-app-id"
    };

Then commit and push the new Messages files and configuration. GitHub Pages will publish messages.html at:

https://onojahezekiah6-hue.github.io/Phone-OS/messages.html

## Privacy note

The four digit ID is a shareable address, not the inbox password. Messages are stored by Firebase and are not end-to-end encrypted. Use a strong, private password and do not send passwords, home addresses, or other sensitive information in messages.
