# Mini-projet - Health-InsurTech

Projet complet pour le TP : prédire les frais de santé de manière éthique.

## Documents à livrer
- `Note_RGPD_Accessibilité.docx`
- `Presentation_Health_InsurTech.pptx`

## Contenu
- `app.py` : application Streamlit
- `train_model.py` : script d'entraînement
- `src/` : modules métier (modèle, auth, logs, graphiques, privacy)
- `artifacts/` : modèle entraîné, métriques, coefficients, audit de biais
- `notebooks/` : notebook d'analyse
- `docs/` : note RGPD/accessibilité et guide de déploiement
- `assets/` : graphiques exportés et captures d'écran

## Choix de conception
- Seules les lignes avec `consentement_rgpd = Oui` sont utilisées pour l'entraînement.
- Les données identifiantes sont exclues du modèle.
- Le modèle final est une **régression linéaire** interprétable.
- La variable `sex` est retirée du modèle final pour limiter le risque de discrimination.
- Une authentification simple et des logs applicatifs sont prévus.

## Lancer en local
```bash
pip install -r requirements.txt
streamlit run app.py
```

## Identifiants de démonstration
- utilisateur : `ADMIN`
- mot de passe : `ADMIN`

À remplacer en production via `st.secrets`.
