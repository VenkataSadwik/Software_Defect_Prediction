# Defect Sentinel

Build a complete, production-quality frontend web application for my machine-learning project:

"An Explainable and Hyperparameter-Optimized Ensemble Learning Framework for Software Defect Prediction"

The website should be clean, modern, responsive, attractive, professional, and suitable for an academic IEEE research project as well as a real ML application.

IMPORTANT:

Do NOT invent project details or ML results.

The UI must be based on the project information provided below.

==================================================

1. PROJECT PURPOSE

==================================================

The project is a Software Defect Prediction system based on the NASA PROMISE PC1 dataset.

The system predicts whether a software module is:

- DEFECTIVE

- NON-DEFECTIVE

The project uses machine learning, feature selection, SMOTE for class imbalance, hyperparameter optimization, ensemble learning, and Explainable AI using SHAP.

The original PC1 dataset contains:

- 21 input software metrics

- 1 target variable: defects

The model training pipeline selects 15 features from the original 21 features using feature selection.

The frontend must NOT expose the internal preprocessing as something the user needs to manually perform. The user should simply provide the required software metrics and the backend/model pipeline should handle preprocessing.

==================================================

2. TECHNOLOGY

==================================================

Build the frontend using:

- React

- TypeScript

- Vite

- Tailwind CSS

- Modern component-based architecture

- React Router

- Recharts or another modern charting library where charts are needed

- Lucide React icons

Use clean reusable components.

Create a proper folder structure:

src/

  components/

  pages/

  layouts/

  services/

  hooks/

  types/

  utils/

  assets/

The frontend should be prepared for connection to a Python/FastAPI or Flask ML backend.

Do NOT implement fake ML predictions as the final solution.

Create a clean API service layer so the backend endpoints can easily be connected later.

==================================================

3. MAIN WEBSITE PAGES

==================================================

Create these pages:

1. Home

2. About / Project Details

3. Single Prediction

4. Bulk Prediction

5. Results / Prediction History

6. Model Insights / Explainability

Use a consistent navigation bar and footer across the application.

==================================================

4. NAVIGATION

==================================================

Create a modern responsive navbar.

Logo/brand:

"DefectAI"

Subtitle or small text:

"Explainable Software Defect Prediction"

Navigation:

- Home

- About

- Single Prediction

- Bulk Prediction

- Model Insights

Add a prominent button:

"Predict Now"

On mobile, convert navigation into a hamburger menu.

The navbar should be sticky while scrolling.

==================================================

5. HOME PAGE

==================================================

Design a visually impressive landing page.

Hero section:

Heading:

"Predict Software Defects Before They Become Problems"

Supporting text:

"An explainable and hyperparameter-optimized machine learning framework for software defect prediction using the NASA PROMISE PC1 dataset."

Primary button:

"Single Prediction"

Secondary button:

"Explore Project"

Add a professional AI/ML visual element using abstract geometric elements, charts, neural-network-inspired patterns, or software/code visuals.

Do not make the design overly flashy.

The visual style should communicate:

- Artificial Intelligence

- Machine Learning

- Software Engineering

- Reliability

- Explainability

==================================================

6. HOME PAGE - PROJECT STATISTICS

==================================================

Create attractive statistic cards:

21

Input Features

15

Selected Features

6

Machine Learning Models

NASA PC1

Dataset

Also show:

"Explainable AI"

using SHAP

"Hyperparameter Optimization"

using GridSearchCV

"Class Balancing"

using SMOTE

Do not claim that 15 features are the original dataset features.

Clearly distinguish:

Original features = 21

Selected features for model training = 15

==================================================

7. HOME PAGE - HOW IT WORKS

==================================================

Create a visually attractive workflow section:

NASA PC1 Dataset

        ↓

Data Preprocessing

        ↓

Train/Test Split

        ↓

Feature Selection

        ↓

Feature Scaling

        ↓

SMOTE

        ↓

Machine Learning Models

        ↓

Hyperparameter Optimization

        ↓

Ensemble / Final Model

        ↓

Prediction

        ↓

SHAP Explainability

Use animated or interactive cards if appropriate, but keep animations subtle.

==================================================

8. HOME PAGE - FEATURES

==================================================

Create feature cards:

1. Accurate Prediction

2. Multiple ML Models

3. Hyperparameter Optimization

4. Class Imbalance Handling

5. Explainable AI

6. Bulk Prediction

7. Visual Analytics

8. Deployment Ready

Each card should have a suitable Lucide icon.

==================================================

9. ABOUT PAGE

==================================================

Create a detailed and professional About page.

This page should contain ALL important project information.

Sections:

A. Project Overview

Explain the problem of software defects and why early defect prediction is useful.

B. Problem Statement

Explain:

- Software defects increase development and maintenance costs.

- Traditional approaches may suffer from imbalance, noise, and model under-optimization.

- Many ML models lack interpretability.

C. Proposed Solution

Explain that the project combines:

- Feature selection

- SMOTE

- Machine learning

- Ensemble learning

- Hyperparameter optimization

- Explainable AI

D. Dataset

NASA PROMISE PC1.

Explain that the dataset contains 21 input software metrics and a defects target.

E. Software Metrics

Display the 21 original features in a professional table.

The features are:

LoC

V(g)

ev(g)

iv(g)

N

V

L

D

I

E

T

IOCode

IOComment

IOBlank

IOCodeAndComment

uniqOp

uniqOpnd

totalOp

totalOpnd

The target variable is:

defects

Clearly state that defects is the prediction target, NOT an input feature.

F. Preprocessing

Explain:

- Data cleaning

- Train/test split

- Feature selection

- Standardization/scaling

- SMOTE

Do not tell the user to manually apply these steps.

G. Feature Selection

Explain that the original 21 input features are reduced to 15 selected features before model training.

H. Machine Learning Models

Display cards for:

- Logistic Regression

- Decision Tree

- Support Vector Machine

- Random Forest

- Gradient Boosting

- XGBoost

I. Hyperparameter Optimization

Explain GridSearchCV and cross-validation.

J. Ensemble Learning

Explain the ensemble component used in the project.

K. Explainable AI

Explain SHAP and feature importance.

L. Evaluation Metrics

Explain:

- Accuracy

- Precision

- Recall

- F1-score

- ROC-AUC

M. Project Benefits

Explain:

- Early identification of defect-prone modules

- Better testing prioritization

- Improved model transparency

- Better understanding of feature contribution

- Support for software quality assurance

Use diagrams/timeline/cards wherever useful.

==================================================

10. SINGLE PREDICTION PAGE

==================================================

This is the MAIN FUNCTIONAL PAGE.

Title:

"Single Software Defect Prediction"

Subtitle:

"Enter software module metrics to predict whether the module is likely to contain defects."

Create a clean form.

IMPORTANT:

The prediction interface should accept the ORIGINAL 21 input features because that is what the implemented prediction workflow expects.

Do NOT ask the user to manually enter only the 15 selected features.

The backend must perform feature selection internally.

Group the 21 inputs into logical sections.

SECTION 1:

McCabe Metrics

- LoC

- V(g)

- ev(g)

- iv(g)

SECTION 2:

Halstead Metrics

- N

- V

- L

- D

- I

- E

- T

SECTION 3:

Code / Comment Metrics

- IOCode

- IOComment

- IOBlank

- IOCodeAndComment

SECTION 4:

Operator / Operand Metrics

- uniqOp

- uniqOpnd

- totalOp

- totalOpnd

Each field should have:

- Label

- Short description

- Numeric input

- Validation

- Optional tooltip

Use appropriate placeholders.

Do NOT invent hard-coded numeric ranges if the actual dataset ranges are not available from the backend.

Use sensible numeric validation such as:

- numeric values only

- prevent invalid strings

- prevent NaN

- prevent empty required fields

Allow:

"Reset Form"

and

"Predict Defect"

buttons.

==================================================

11. SINGLE PREDICTION RESULT

==================================================

After submitting the form, display a beautiful prediction result card.

Example structure:

Prediction Result

DEFECTIVE

Probability:

87.4%

Confidence:

High

Model:

Final Selected Model

The exact probability/model returned by the backend must be displayed.

Do NOT hard-code prediction results.

Use different visual states for:

- Defective

- Non-defective

- Loading

- Error

Add:

"View Explanation"

button.

This should take the user to the explainability/result section.

==================================================

12. BULK PREDICTION PAGE

==================================================

Create a professional bulk prediction interface.

Title:

"Bulk Software Defect Prediction"

Subtitle:

"Upload multiple software module records and generate predictions automatically."

Allow users to upload:

- Excel (.xlsx)

- CSV (.csv)

If the requirement is specifically to upload a folder, design the interface to support folder selection where browser capabilities permit, but prioritize CSV/XLSX because these are the standard structured formats for ML batch prediction.

Create a drag-and-drop upload area.

Example:

"Drag & Drop your dataset here"

or

"Browse Files"

Show:

- file name

- file size

- number of records

- validation status

Before prediction, validate:

- required feature columns exist

- numeric values are valid

- column names are recognized

The input file should contain the 21 original feature columns.

Do NOT require the target "defects" column for prediction.

==================================================

13. BULK PREDICTION RESULTS

==================================================

After uploading and processing, show:

Total Records

Defective

Non-Defective

Average Defect Probability

Create:

- prediction summary cards

- pie/donut chart

- probability distribution

- prediction table

Prediction table columns:

Record

Prediction

Defect Probability

Confidence

Allow:

- Search

- Sort

- Filter by Defective / Non-Defective

- Pagination

Add:

"Download Results"

button.

The downloaded result should contain the original records plus:

- prediction

- defect probability

- confidence

The actual processing and prediction must happen through the backend ML model.

==================================================

14. MODEL INSIGHTS PAGE

==================================================

Create a dedicated page:

"Model Insights & Explainability"

This is a high-impact page because explainability is one of the main contributions of the project.

Include:

A. Feature Importance

Display a horizontal bar chart.

B. SHAP Summary

Provide an area where the backend-generated SHAP visualization/data can be displayed.

C. Prediction Explanation

When a prediction is selected, display:

Feature

Impact

Direction

Example UI:

V(g)       +0.82    Increases defect likelihood

E          +0.51    Increases defect likelihood

D          -0.18    Decreases defect likelihood

IMPORTANT:

The values must come from the backend/model.

Do not fabricate SHAP values.

Explain clearly:

"Positive contribution → pushes prediction toward defect"

"Negative contribution → pushes prediction toward non-defect"

==================================================

15. MODEL PERFORMANCE SECTION

==================================================

On the Model Insights page, include a model comparison section.

Show:

- Logistic Regression

- Decision Tree

- Random Forest

- Gradient Boosting

- SVM

- XGBoost

Metrics:

- Accuracy

- Precision

- Recall

- F1-score

Use charts and tables.

The research paper reports approximately:

Random Forest:

Accuracy = 96.61%

XGBoost:

Accuracy = 95.88%

Gradient Boosting:

Accuracy = 94.18%

These should be presented as "reported research results" rather than dynamically pretending they are newly calculated by the frontend.

==================================================

16. RESULTS / HISTORY PAGE

==================================================

Create a useful "Prediction History" page.

Store recent frontend prediction records locally initially.

Display:

- Date/time

- Prediction

- Probability

- Type: Single / Bulk

Provide:

- Search

- Filter

- Clear history

Design it so it can later be connected to a backend database.

Do not require authentication unless explicitly needed.

==================================================

17. API ARCHITECTURE

==================================================

Prepare a clean API service layer.

Example:

src/services/api.ts

Create functions such as:

predictSingle(features)

predictBulk(file)

getModelMetrics()

getFeatureImportance()

getShapExplanation()

Use environment variables:

VITE_API_BASE_URL

Do not put API URLs directly throughout components.

Example backend endpoints expected:

POST /api/predict

POST /api/predict/bulk

GET /api/model/metrics

GET /api/model/features

POST /api/explain

The frontend should handle:

- loading

- success

- API errors

- timeout

- invalid input

- invalid files

- backend unavailable

==================================================

18. DESIGN SYSTEM

==================================================

Design should look like a premium modern AI/ML SaaS dashboard.

Style:

- clean

- minimal

- professional

- academic + modern

- attractive

- responsive

Use:

- white/light background

- dark navy/charcoal text

- subtle blue/indigo accent

- glass-like cards only where appropriate

- rounded cards

- subtle shadows

- clean typography

- generous spacing

Avoid:

- excessive gradients

- excessive animations

- childish illustrations

- excessive neon colors

- cluttered dashboards

Typography should be highly readable.

==================================================

19. RESPONSIVE DESIGN

==================================================

The website must work perfectly on:

- Desktop

- Laptop

- Tablet

- Mobile

For the prediction form:

Desktop:

2-column layout where appropriate.

Tablet:

1–2 columns depending on width.

Mobile:

single-column layout.

Bulk upload and result tables should be horizontally scrollable on small screens.

==================================================

20. ACCESSIBILITY

==================================================

Implement:

- semantic HTML

- keyboard navigation

- visible focus states

- proper labels

- accessible buttons

- ARIA labels where required

- good color contrast

- error messages associated with inputs

==================================================

21. UX DETAILS

==================================================

Add:

- loading skeletons

- toast notifications

- form validation

- confirmation states

- empty states

- error states

- smooth transitions

- hover states

- tooltip explanations

Prediction submission should feel responsive.

Use a progress indicator for bulk prediction:

Uploading

→ Validating

→ Processing

→ Predicting

→ Complete

==================================================

22. FOOTER

==================================================

Create a professional footer.

Include:

DefectAI

"Explainable Software Defect Prediction"

Links:

- Home

- About

- Single Prediction

- Bulk Prediction

- Model Insights

Also show:

"Built for intelligent software quality assurance."

==================================================

23. IMPORTANT ML INTEGRATION RULES

==================================================

The frontend is ONLY the interface.

Do not implement a fake ML algorithm in JavaScript.

The trained Python model should remain responsible for prediction.

The frontend sends the 21 original input features to the backend.

Backend pipeline:

21 input features

→ feature selector

→ scaler

→ trained final model

→ prediction

→ probability

→ explanation

For bulk prediction:

Excel/CSV

→ backend validation

→ preprocessing

→ model prediction

→ probabilities

→ results

→ frontend visualization

==================================================

24. DATA CONSISTENCY

==================================================

Use these original input feature names exactly:

LoC

V(g)

ev(g)

iv(g)

N

V

L

D

I

E

T

IOCode

IOComment

IOBlank

IOCodeAndComment

uniqOp

uniqOpnd

totalOp

totalOpnd

There are 19 names listed above.

IMPORTANT:

The PC1 project is described as having 21 input features. Before final implementation, inspect the actual trained model's feature list / notebook / dataset metadata and use the EXACT 21 feature names expected by the trained pipeline.

Do NOT invent the missing feature names.

The frontend must ultimately match the backend's actual feature order exactly.

==================================================

25. PROJECT ARCHITECTURE

==================================================

Use reusable components such as:

Navbar

Footer

HeroSection

StatCard

FeatureCard

MetricCard

WorkflowStep

FeatureInput

FeatureGroup

PredictionResult

ProbabilityGauge

ModelComparisonChart

FeatureImportanceChart

ShapExplanation

FileUploader

BulkResultTable

LoadingState

ErrorState

EmptyState

Toast

Keep components modular.

==================================================

26. FINAL QUALITY REQUIREMENT

==================================================

The final website should feel like a real deployed AI product, not a college-project template.

Prioritize:

1. Usability

2. Visual quality

3. Responsive design

4. Clear information architecture

5. ML functionality

6. Explainability

7. Professional presentation

The most important user journey should be:

HOME

 ↓

SINGLE PREDICTION

 ↓

ENTER SOFTWARE METRICS

 ↓

PREDICT DEFECT

 ↓

VIEW PROBABILITY

 ↓

VIEW SHAP EXPLANATION

And for multiple records:

HOME

 ↓

BULK PREDICTION

 ↓

UPLOAD CSV/XLSX

 ↓

VALIDATE

 ↓

PREDICT

 ↓

VIEW SUMMARY

 ↓

FILTER RESULTS

 ↓

DOWNLOAD RESULTS

Build the complete frontend with all pages, components, routing, responsive styling, validation, charts, API service abstraction, loading/error states, and sample/mock API responses only for development.

Clearly mark mock data/API sections so they can be replaced by the real Python ML backend.

Do not claim that mock predictions are real predictions.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/01929a48-be23-43e8-bcb5-93e18ebbb9a0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
