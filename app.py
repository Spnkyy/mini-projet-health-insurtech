from __future__ import annotations
import json
from pathlib import Path

import pandas as pd
import streamlit as st

from src.auth import login_form
from src.charts import scatter_bmi, scatter_age, correlation_heatmap, coefficient_bar
from src.logger import get_logger
from src.modeling import load_dataset, get_training_dataset, load_metrics, predict_charge, train_and_save_model
from src.privacy import PRIVACY_NOTICE, ACCESSIBILITY_MEASURES


st.set_page_config(
    page_title="Health-InsurTech",
    page_icon="💙",
    layout="wide",
    initial_sidebar_state="expanded",
)

logger = get_logger()


@st.cache_data
def get_data():
    return load_dataset()


@st.cache_data
def get_consented_data():
    return get_training_dataset()


@st.cache_data
def get_metrics():
    return load_metrics()


def ensure_model_ready():
    artifacts = Path(__file__).resolve().parent / "artifacts" / "model.joblib"
    if not artifacts.exists():
        train_and_save_model()


def log_simulation(age, bmi, children, smoker, region, prediction):
    age_bucket = f"{(age // 10) * 10}-{(age // 10) * 10 + 9}"
    bmi_bucket = ">=30" if bmi >= 30 else "<30"
    logger.info(
        "simulation | age_bucket=%s | bmi_bucket=%s | children=%s | smoker=%s | region=%s | prediction=%.2f",
        age_bucket,
        bmi_bucket,
        children,
        smoker,
        region,
        prediction,
    )


def consent_gate():
    if st.session_state.get("consent_ok"):
        return True

    st.title("💙 Health-InsurTech")
    st.info("Avant toute utilisation, merci de lire et d'accepter la notice de confidentialité.")
    st.markdown(PRIVACY_NOTICE)
    accept = st.checkbox(
        "J'accepte l'utilisation strictement nécessaire de mes données de saisie pour obtenir une estimation."
    )
    if st.button("Entrer dans l'application", type="primary", disabled=not accept):
        st.session_state["consent_ok"] = True
        logger.info("consent_accepted")
        st.rerun()
    st.stop()


def sidebar():
    st.sidebar.title("Navigation")
    st.sidebar.write("Application de simulation des frais médicaux")
    st.sidebar.markdown("### Mesures d'accessibilité")
    for item in ACCESSIBILITY_MEASURES:
        st.sidebar.write(f"- {item}")
    if st.sidebar.button("Se déconnecter"):
        for key in ["authenticated", "username", "role", "consent_ok"]:
            st.session_state.pop(key, None)
        st.rerun()


def dashboard_tab(df_train: pd.DataFrame, metrics: dict):
    st.subheader("Dashboard interactif")
    col1, col2, col3, col4 = st.columns(4)
    col1.metric("Lignes brutes", metrics["n_rows_total"])
    col2.metric("Lignes consenties", metrics["n_rows_consented"])
    col3.metric("MAE", f"{metrics['mae']:.0f} €")
    col4.metric("R²", f"{metrics['r2']:.3f}")

    st.plotly_chart(scatter_bmi(df_train), use_container_width=True)
    st.caption(
        "Lecture : les charges augmentent fortement chez les profils fumeurs, surtout lorsque le BMI est élevé."
    )

    st.plotly_chart(scatter_age(df_train), use_container_width=True)
    st.caption("Lecture : l'âge est positivement corrélé aux frais médicaux annuels.")

    st.plotly_chart(correlation_heatmap(df_train), use_container_width=True)
    st.caption(
        "Lecture : les corrélations les plus fortes concernent l'âge, le BMI et la variable fumeur (via le modèle)."
    )


def simulation_tab(metrics: dict):
    st.subheader("Simulation en temps réel")
    with st.form("simulation_form"):
        c1, c2, c3 = st.columns(3)
        age = c1.slider("Âge", 18, 64, 35)
        bmi = c2.slider("BMI", 15.0, 55.0, 27.5, 0.1)
        children = c3.selectbox("Nombre d'enfants", [0, 1, 2, 3, 4, 5])

        c4, c5 = st.columns(2)
        smoker = c4.selectbox(
            "Statut tabagique", ["no", "yes"], format_func=lambda x: "Non fumeur" if x == "no" else "Fumeur"
        )
        region = c5.selectbox(
            "Région", ["northeast", "northwest", "southeast", "southwest"]
        )

        submitted = st.form_submit_button("Estimer mon tarif", type="primary")

    if submitted:
        prediction = predict_charge(age, bmi, children, smoker, region)
        interval = metrics["mae"]
        st.success(f"Estimation : **{prediction:,.2f} €** / an".replace(",", " "))
        st.write(
            f"Intervalle indicatif : entre **{max(0, prediction - interval):,.2f} €** et **{prediction + interval:,.2f} €**".replace(",", " ")
        )
        st.warning(
            "Cette estimation est indicative et ne remplace pas une offre contractuelle finale."
        )
        st.markdown(
            "- Les variables identifiantes ne sont pas demandées.\n"
            "- Le sexe est volontairement retiré du modèle final pour réduire le risque de discrimination.\n"
            "- Les simulations sont journalisées de manière minimale pour la sécurité."
        )
        log_simulation(age, bmi, children, smoker, region, prediction)


def conformity_tab(df_train: pd.DataFrame):
    st.subheader("Conformité, interprétabilité et logs")

    coef_path = Path(__file__).resolve().parent / "artifacts" / "coefficients.json"
    fairness_path = Path(__file__).resolve().parent / "artifacts" / "fairness.json"
    coef_df = pd.read_json(coef_path)
    fairness = json.loads(fairness_path.read_text(encoding="utf-8"))

    st.plotly_chart(coefficient_bar(coef_df), use_container_width=True)
    st.caption(
        "Le coefficient le plus élevé est associé au statut fumeur, puis à l'âge et au BMI."
    )

    st.markdown("### Audit de biais")
    col1, col2 = st.columns(2)
    col1.dataframe(pd.DataFrame(fairness["smoker"]))
    col2.dataframe(pd.DataFrame(fairness["region"]))

    st.markdown(
        "### Atténuation proposée\n"
        "1. exclusion des données identifiantes et de la variable `sex` du modèle final ;\n"
        "2. suivi systématique de l'erreur par groupe (fumeur, région, sexe pour audit uniquement) ;\n"
        "3. revue humaine si l'estimation sort d'une plage de confiance trop large."
    )

    st.markdown("### Extrait des logs applicatifs")
    log_path = Path(__file__).resolve().parent / "logs" / "app.log"
    if log_path.exists():
        lines = log_path.read_text(encoding="utf-8").splitlines()[-10:]
        st.code("\n".join(lines) if lines else "Aucun log pour l'instant.")
    else:
        st.code("Aucun log pour l'instant.")


def main():
    ensure_model_ready()
    if not st.session_state.get("authenticated"):
        st.title("💙 Health-InsurTech")
        st.write("Application éthique d'estimation des frais médicaux.")
        if not login_form():
            st.stop()

    consent_gate()
    sidebar()

    df_train = get_consented_data()
    metrics = get_metrics()

    st.title("Health-InsurTech : estimation éthique des frais médicaux")
    st.caption(
        "Modèle linéaire interprétable entraîné uniquement sur les lignes avec consentement explicite."
    )

    tab1, tab2, tab3 = st.tabs(["Dashboard", "Simulation", "Conformité & sécurité"])
    with tab1:
        dashboard_tab(df_train, metrics)
    with tab2:
        simulation_tab(metrics)
    with tab3:
        conformity_tab(df_train)


if __name__ == "__main__":
    main()
