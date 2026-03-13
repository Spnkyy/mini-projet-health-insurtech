from __future__ import annotations
import pandas as pd
import plotly.express as px

def scatter_bmi(df: pd.DataFrame):
    return px.scatter(
        df,
        x="bmi",
        y="charges",
        color="smoker",
        size="age",
        hover_data=["region", "children"],
        title="BMI vs frais médicaux",
        labels={"bmi": "BMI", "charges": "Frais médicaux"}
    )

def scatter_age(df: pd.DataFrame):
    return px.scatter(
        df,
        x="age",
        y="charges",
        color="smoker",
        size="bmi",
        hover_data=["region", "children"],
        title="Âge vs frais médicaux",
        labels={"age": "Âge", "charges": "Frais médicaux"}
    )

def correlation_heatmap(df: pd.DataFrame):
    corr = df[["age", "bmi", "children", "charges"]].corr(numeric_only=True)
    fig = px.imshow(
        corr,
        text_auto=".2f",
        aspect="auto",
        title="Corrélation entre âge, BMI, enfants et charges"
    )
    return fig

def coefficient_bar(coef_df: pd.DataFrame):
    return px.bar(
        coef_df.sort_values("coefficient"),
        x="coefficient",
        y="variable",
        orientation="h",
        title="Poids relatifs du modèle linéaire"
    )
