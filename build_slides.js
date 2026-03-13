const pptxgen = require('pptxgenjs');
const {
  imageSizingCrop,
  imageSizingContain,
  warnIfSlideHasOverlaps,
  warnIfSlideElementsOutOfBounds,
  calcTextBox,
  safeOuterShadow,
} = require('/home/oai/skills/slides/pptxgenjs_helpers');
const path = require('path');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'OpenAI';
pptx.company = 'OpenAI';
pptx.subject = 'Mini-projet Health-InsurTech';
pptx.title = 'Health-InsurTech : Prédire les frais de santé de manière éthique';
pptx.lang = 'fr-FR';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'fr-FR'
};

const C = {
  navy: '0F2747',
  blue: '0F62FE',
  sky: 'DDEBFF',
  slate: '5C6B7A',
  orange: 'F28C28',
  mint: 'EAF6F4',
  light: 'F7FAFC',
  border: 'D7E2F0',
  white: 'FFFFFF',
  dark: '1B1F23'
};
const root = '/mnt/data/health_insurtech_tp';
const assets = p => path.join(root, 'assets', p);

function addBg(slide) {
  slide.background = { color: C.white };
  slide.addShape(pptx.ShapeType.rect, { x:0, y:0, w:13.333, h:0.35, fill:{color:C.blue}, line:{color:C.blue} });
}
function addTitle(slide, title, subtitle='') {
  slide.addText(title, { x:0.7, y:0.5, w:6.5, h:0.5, fontFace:'Aptos Display', fontSize:26, bold:true, color:C.navy, margin:0 });
  if (subtitle) slide.addText(subtitle, { x:0.7, y:1.0, w:7.2, h:0.35, fontSize:11.5, color:C.slate, margin:0 });
}
function addFooter(slide, txt='Mini-projet • Health-InsurTech') {
  slide.addText(txt, { x:0.7, y:7.05, w:4.6, h:0.2, fontSize:9, color:'6B7280', margin:0 });
}
function bulletText(items) {
  return items.map(t => ({ text: t, options: { bullet: { indent: 16 } } }));
}

// Slide 1
{
  const slide = pptx.addSlide();
  slide.background = { color: C.white };
  slide.addShape(pptx.ShapeType.rect, { x:0, y:0, w:13.333, h:7.5, fill:{color:'EEF5FF'}, line:{color:'EEF5FF'} });
  slide.addShape(pptx.ShapeType.rect, { x:0, y:0, w:13.333, h:0.42, fill:{color:C.blue}, line:{color:C.blue} });
  slide.addText('Health-InsurTech', { x:0.7, y:1.0, w:5.5, h:0.6, fontFace:'Aptos Display', fontSize:28, bold:true, color:C.navy, margin:0 });
  slide.addText('Prédire les frais de santé de manière éthique', { x:0.7, y:1.65, w:5.7, h:0.75, fontFace:'Aptos Display', fontSize:22, bold:true, color:C.blue, margin:0 });
  slide.addText('TP complet : RGPD, accessibilité, régression interprétable, application Streamlit, sécurité et package de déploiement.', { x:0.7, y:2.6, w:5.2, h:0.9, fontSize:13.5, color:C.slate, margin:0 });
  slide.addText('Livrables inclus : notebook, code Streamlit, note RGPD, modèle entraîné et support de présentation.', { x:0.7, y:3.8, w:4.8, h:0.55, fontSize:13, color:C.dark, bold:false, margin:0 });
  slide.addImage({ path: assets('hero.png'), ...imageSizingContain(assets('hero.png'), 6.45, 0.9, 5.95, 5.45) });
  slide.addShape(pptx.ShapeType.roundRect, { x:0.7, y:5.55, w:3.7, h:0.7, rectRadius:0.08, fill:{color:C.white}, line:{color:C.border}, shadow:safeOuterShadow('000000',0.12,45,1.2,1.2) });
  slide.addText('Modèle final : régression linéaire\nEntraînement sur données consenties', { x:0.95, y:5.74, w:3.2, h:0.34, fontSize:13, color:C.navy, bold:true, margin:0 });
  addFooter(slide);
  warnIfSlideHasOverlaps(slide, pptx); warnIfSlideElementsOutOfBounds(slide, pptx);
}

// Slide 2
{
  const slide = pptx.addSlide(); addBg(slide); addTitle(slide, 'Cadrage du projet et approche privacy by design', 'Objectif : produire une estimation compréhensible sans exploiter les données sensibles inutiles.');
  slide.addShape(pptx.ShapeType.roundRect, { x:0.7, y:1.5, w:5.25, h:4.9, rectRadius:0.05, fill:{color:C.light}, line:{color:C.border} });
  slide.addText('Décisions de conception', { x:1.0, y:1.8, w:3.2, h:0.3, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText(bulletText([
    'Exclusion des colonnes identifiantes : nom, email, téléphone, n° de sécurité sociale, IP, ville, code postal.',
    'Entraînement limité aux lignes avec consentement RGPD explicite.',
    'Variable sex retirée du modèle final ; elle ne sert qu’à l’audit des écarts.',
    'Interface avec message de consentement, authentification et logs minimisés.'
  ]), { x:1.0, y:2.2, w:4.45, h:3.7, fontSize:16, color:C.dark, breakLine:false, paraSpaceAfterPt:8, valign:'top' });

  // flow strip
  const y = 1.8, h = 0.95, w = 1.35;
  const xs = [6.35, 7.9, 9.45, 11.0];
  const labels = [
    ['Données', 'consenties'], ['Prétraitement', 'minimal'], ['Régression', 'interprétable'], ['App', 'sécurisée']
  ];
  xs.forEach((x, i) => {
    slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius:0.06, fill:{color: i%2===0 ? 'EAF2FF' : 'FFF4E8'}, line:{color:C.border} });
    slide.addText(labels[i][0], { x:x+0.10, y:y+0.22, w:w-0.20, h:0.18, fontSize:14, bold:true, color:C.navy, align:'center', margin:0 });
    slide.addText(labels[i][1], { x:x+0.10, y:y+0.48, w:w-0.20, h:0.16, fontSize:10.5, color:C.slate, align:'center', margin:0 });
  });
  slide.addImage({ path: assets('app_mockup.png'), ...imageSizingContain(assets('app_mockup.png'), 6.2, 3.0, 6.5, 3.0) });
  addFooter(slide);
  warnIfSlideHasOverlaps(slide, pptx); warnIfSlideElementsOutOfBounds(slide, pptx);
}

// Slide 3
{
  const slide = pptx.addSlide(); addBg(slide); addTitle(slide, 'Données retenues pour le modèle', 'Jeu brut : 1 338 lignes ; jeu d’entraînement éthique : 1 137 lignes avec consentement explicite.');
  slide.addShape(pptx.ShapeType.rect, { x:0.82, y:1.6, w:0.12, h:2.15, fill:{color:C.blue}, line:{color:C.blue} });
  slide.addText('Variables gardées', { x:0.95, y:1.72, w:1.9, h:0.25, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText('âge\nBMI\nnombre d’enfants\nstatut fumeur\nrégion', { x:1.0, y:2.05, w:1.8, h:1.0, fontSize:17.5, color:C.dark, bold:true, margin:0, breakLine:true });
  slide.addText('Variables supprimées : identité, contact, n° de sécurité sociale, IP, ville, code postal, date de naissance, mutuelle.', { x:0.95, y:3.35, w:2.75, h:0.5, fontSize:12.2, color:C.slate, margin:0 });

  slide.addImage({ path: assets('bmi_charges.png'), ...imageSizingContain(assets('bmi_charges.png'), 4.25, 1.55, 4.25, 2.35) });
  slide.addImage({ path: assets('age_charges.png'), ...imageSizingContain(assets('age_charges.png'), 8.65, 1.55, 4.0, 2.35) });
  slide.addImage({ path: assets('correlation_heatmap.png'), ...imageSizingContain(assets('correlation_heatmap.png'), 4.25, 4.15, 4.0, 2.55) });
  slide.addShape(pptx.ShapeType.roundRect, { x:8.55, y:4.35, w:4.0, h:2.15, rectRadius:0.05, fill:{color:C.light}, line:{color:C.border} });
  slide.addText('Constats', { x:8.85, y:4.62, w:1.4, h:0.2, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText(bulletText([
    'Les frais augmentent fortement chez les profils fumeurs.',
    'L’âge et le BMI sont positivement corrélés aux charges.',
    'Le dashboard met en avant ces corrélations dans l’application.'
  ]), { x:8.85, y:4.95, w:3.2, h:1.25, fontSize:15.5, color:C.dark, paraSpaceAfterPt:7 });
  addFooter(slide);
  warnIfSlideHasOverlaps(slide, pptx); warnIfSlideElementsOutOfBounds(slide, pptx);
}

// Slide 4
{
  const slide = pptx.addSlide(); addBg(slide); addTitle(slide, 'Modèle interprétable : régression linéaire', 'Pourquoi ce choix : coefficients lisibles, explication simple des effets et intégration rapide dans Streamlit.');
  slide.addShape(pptx.ShapeType.roundRect, { x:0.7, y:1.55, w:3.15, h:4.85, rectRadius:0.05, fill:{color:C.light}, line:{color:C.border} });
  slide.addText('Performance', { x:1.0, y:1.9, w:1.6, h:0.25, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText('MAE\n3 894 €', { x:1.0, y:2.3, w:1.15, h:0.8, fontSize:21, bold:true, color:C.blue, margin:0, breakLine:true });
  slide.addText('RMSE\n5 815 €', { x:2.25, y:2.3, w:1.15, h:0.8, fontSize:21, bold:true, color:C.blue, margin:0, breakLine:true });
  slide.addText('R²\n0,749', { x:1.0, y:3.35, w:1.1, h:0.8, fontSize:21, bold:true, color:C.orange, margin:0, breakLine:true });
  slide.addText('Lecture métier', { x:1.0, y:4.45, w:1.8, h:0.2, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText(bulletText([
    'Le statut fumeur est de loin le facteur le plus impactant.',
    'L’âge puis le BMI renforcent ensuite la prime estimée.',
    'La région a un effet plus faible et secondaire.'
  ]), { x:1.0, y:4.75, w:2.3, h:1.3, fontSize:15.5, color:C.dark, paraSpaceAfterPt:7 });
  slide.addImage({ path: assets('coefficients.png'), ...imageSizingContain(assets('coefficients.png'), 4.15, 1.55, 8.15, 4.95) });
  addFooter(slide);
  warnIfSlideHasOverlaps(slide, pptx); warnIfSlideElementsOutOfBounds(slide, pptx);
}

// Slide 5
{
  const slide = pptx.addSlide(); addBg(slide); addTitle(slide, 'Audit de biais et atténuation', 'Le modèle reste globalement explicable mais l’erreur n’est pas uniforme selon les groupes.');
  slide.addImage({ path: assets('fairness_smoker.png'), ...imageSizingContain(assets('fairness_smoker.png'), 0.85, 1.6, 5.8, 2.7) });
  slide.addImage({ path: assets('fairness_region.png'), ...imageSizingContain(assets('fairness_region.png'), 6.7, 1.6, 5.8, 2.7) });
  slide.addShape(pptx.ShapeType.roundRect, { x:0.85, y:4.6, w:11.7, h:1.55, rectRadius:0.05, fill:{color:'FFF7ED'}, line:{color:'F5CBA7'} });
  slide.addText('Constat principal', { x:1.15, y:4.82, w:2.0, h:0.2, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText('L’erreur moyenne est nettement plus élevée pour les profils fumeurs ; cela justifie un monitoring spécifique et une communication prudente de l’intervalle d’estimation.', { x:3.15, y:4.78, w:8.6, h:0.52, fontSize:15.5, color:C.dark, margin:0 });
  slide.addText('Plan d’atténuation : retrait de `sex` du modèle final • suivi de la MAE par groupe • revue humaine des cas extrêmes • conservation de logs non identifiants.', { x:1.15, y:5.42, w:10.8, h:0.35, fontSize:15, color:C.slate, margin:0 });
  addFooter(slide);
  warnIfSlideHasOverlaps(slide, pptx); warnIfSlideElementsOutOfBounds(slide, pptx);
}

// Slide 6
{
  const slide = pptx.addSlide(); addBg(slide); addTitle(slide, 'Application Streamlit, sécurité et livrables', 'Le projet livré comprend le code prêt à exécuter, la documentation et le support de soutenance.');
  slide.addImage({ path: assets('app_mockup.png'), ...imageSizingContain(assets('app_mockup.png'), 0.7, 1.45, 7.0, 4.9) });
  slide.addShape(pptx.ShapeType.roundRect, { x:8.0, y:1.55, w:4.6, h:4.75, rectRadius:0.05, fill:{color:C.light}, line:{color:C.border} });
  slide.addText('Ce qui est livré', { x:8.35, y:1.9, w:2.0, h:0.2, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText(bulletText([
    'Application Streamlit avec authentification, consentement RGPD et logs.',
    'Notebook d’analyse + modèle entraîné + graphiques exportés.',
    'Note RGPD / accessibilité au format DOCX.',
    'Instructions de déploiement pour Streamlit Cloud ou Render.'
  ]), { x:8.35, y:2.25, w:3.65, h:2.3, fontSize:15.5, color:C.dark, paraSpaceAfterPt:8 });
  slide.addText('Point d’honnêteté', { x:8.35, y:4.95, w:1.9, h:0.2, fontSize:18, bold:true, color:C.navy, margin:0 });
  slide.addText('Le package de déploiement est prêt, mais aucune URL publique n’a été publiée depuis cet environnement.', { x:8.35, y:5.28, w:3.65, h:0.55, fontSize:15.5, color:C.slate, margin:0 });
  addFooter(slide, 'Support de présentation • Health-InsurTech');
  warnIfSlideHasOverlaps(slide, pptx); warnIfSlideElementsOutOfBounds(slide, pptx);
}

pptx.writeFile({ fileName: path.join(root, 'docs', 'Presentation_Health_InsurTech.pptx') });
