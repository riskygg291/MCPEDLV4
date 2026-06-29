// app.js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Login Google
document.getElementById("loginGoogle").onclick = () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider);
};

// Tampilkan profil
auth.onAuthStateChanged(user=>{
  if(user){
    document.getElementById("profile").innerHTML = `
      <img src="${user.photoURL}" width="50"> 
      <span>${user.displayName}</span>
      <button onclick="editProfile()">Edit Profil</button>
    `;
  }
});

// Tambah Addon
document.getElementById("addAddon").onclick = async ()=>{
  const name = document.getElementById("addonName").value;
  const link = window.location.href+"?addon="+encodeURIComponent(name);
  await db.collection("addons").add({
    name, link, user:auth.currentUser.uid, created:Date.now()
  });
};

// Tampilkan Addon
db.collection("addons").onSnapshot(snapshot=>{
  const list = document.getElementById("addonList");
  list.innerHTML="";
  snapshot.forEach(doc=>{
    const addon = doc.data();
    list.innerHTML += `
      <div class="addon">
        <h3>${addon.name}</h3>
        <a href="${addon.link}" target="_blank">Salin Link</a>
        <div>
          ⭐ Rating: <span id="rating-${doc.id}"></span>
          <button onclick="rateAddon('${doc.id}',5)">★</button>
        </div>
        <div>
          💬 Komentar:
          <input id="comment-${doc.id}" placeholder="Tulis komentar">
          <button onclick="commentAddon('${doc.id}')">Kirim</button>
        </div>
      </div>
    `;
  });
});

// Rating
function rateAddon(id,stars){
  db.collection("addons").doc(id).collection("ratings").add({
    stars, user:auth.currentUser.uid
  });
}

// Komentar
function commentAddon(id){
  const text=document.getElementById("comment-"+id).value;
  db.collection("addons").doc(id).collection("comments").add({
    text, user:auth.currentUser.uid, time:Date.now()
  });
}

// Edit Profil
function editProfile(){
  const newName=prompt("Masukkan nama baru:");
  auth.currentUser.updateProfile({displayName:newName});
}