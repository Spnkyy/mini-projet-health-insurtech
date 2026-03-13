from __future__ import annotations
import hashlib
import hmac
import streamlit as st

DEMO_USERS = {
    "ADMIN": {
        "password_hash": "835d6dc88b708bc646d6db82c853ef4182fabbd4a8de59c213f2b5ab3ae7d9be",
        "role": "admin"
    }
}

def _sha256(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()

def _get_user_store() -> dict:
    if "auth" in st.secrets:
        return dict(st.secrets["auth"])
    return DEMO_USERS

def check_credentials(username: str, password: str) -> tuple[bool, str]:
    users = _get_user_store()
    user = users.get(username)
    if not user:
        return False, ""
    expected_hash = user.get("password_hash", "")
    if hmac.compare_digest(_sha256(password), expected_hash):
        return True, user.get("role", "viewer")
    return False, ""

def login_form():
    if st.session_state.get("authenticated"):
        return True

    st.subheader("Authentification")
    st.caption("Compte de démonstration local : ADMIN / ADMIN. En production, remplace les secrets.")
    with st.form("login_form", clear_on_submit=False):
        username = st.text_input("Nom d'utilisateur")
        password = st.text_input("Mot de passe", type="password")
        submitted = st.form_submit_button("Se connecter")
    if submitted:
        ok, role = check_credentials(username.strip(), password)
        if ok:
            st.session_state["authenticated"] = True
            st.session_state["username"] = username.strip()
            st.session_state["role"] = role
            st.success("Connexion réussie.")
            st.rerun()
        else:
            st.error("Identifiants invalides.")
    return False
