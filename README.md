# NetSentinel AI

### An Intelligent Network Monitoring, Anomaly Detection, Root Cause Analysis and Adaptive Optimisation System

---

## 1. Project Overview

**NetSentinel AI** is an intelligent, AI-powered network monitoring platform designed to monitor network performance, detect unusual network behaviour, identify potential security threats, investigate network issues, and explore network optimisation strategies.

Traditional network monitoring systems primarily display network statistics and generate alerts when predefined thresholds are crossed. However, identifying the actual reason behind network problems often requires manual investigation.

NetSentinel AI aims to go beyond traditional monitoring by combining **Machine Learning, Deep Learning, Agentic AI, and Reinforcement Learning** into a unified platform.

The system will collect network performance metrics and traffic information, analyse the collected data using machine learning models, investigate detected anomalies through an AI-powered diagnostic workflow, and evaluate optimisation strategies in a simulated network environment.

The project is currently in the **frontend development phase**. The frontend will provide a centralised dashboard through which users can access the different monitoring, analytics, security, diagnosis, and optimisation modules.

---

## 2. Project Objectives

The major objectives of NetSentinel AI are:

- Monitor network performance in real time.
- Track important network metrics such as latency, jitter, throughput, packet loss, and bandwidth utilisation.
- Detect unusual network behaviour using Machine Learning.
- Identify and classify potential network security threats.
- Analyse detected anomalies and investigate their possible root causes.
- Provide understandable AI-generated diagnostic explanations.
- Recommend possible actions to improve network performance.
- Explore adaptive network optimisation using Reinforcement Learning.
- Provide an interactive dashboard for visualising network health and analytical results.

---

## 3. Key Features

### 3.1 Intelligent Network Monitoring

Monitor network performance through a centralised interface.

Important metrics:

- **Latency:** Time taken for data to travel across a network.
- **Jitter:** Variation in packet arrival time.
- **Throughput:** Actual rate of successful data transmission.
- **Packet Loss:** Percentage of packets that fail to reach their destination.
- **Bandwidth Utilisation:** Amount of available network bandwidth currently being used.
- **Network Traffic:** Information about traffic volume and protocol distribution.

### 3.2 Machine Learning-Based Anomaly Detection

The system will analyse network metrics and identify unusual patterns that may indicate performance degradation or abnormal network behaviour.

Planned techniques:

- Isolation Forest for performance anomaly detection.
- Random Forest for security traffic classification.
- XGBoost for network traffic classification.
- Feed-Forward Neural Network (FFNN) for deep learning-based classification.

### 3.3 Network Security Analysis

The Security Centre will display suspicious network activity and classified traffic patterns.

The system aims to identify categories such as:

- Normal traffic.
- Denial-of-Service (DoS) patterns.
- Distributed Denial-of-Service (DDoS) patterns.
- Port scanning.
- Brute-force activity.
- Other supported attack categories from the selected datasets.

The actual classification capabilities will depend on the trained models and available datasets.

### 3.4 Agentic AI-Based Diagnosis

Agentic AI will help investigate detected anomalies rather than simply displaying alerts.

The diagnostic workflow will:

1. Receive an anomaly or security alert.
2. Collect relevant network metrics and model predictions.
3. Analyse the available evidence.
4. Identify possible contributing factors.
5. Generate an understandable explanation.
6. Suggest possible corrective actions.

The AI should distinguish between confirmed observations and possible causes. It must not present an unverified assumption as a confirmed root cause.

### 3.5 Reinforcement Learning-Based Network Optimisation

The project will explore Reinforcement Learning to evaluate network optimisation strategies.

The RL agent will interact with a simulated network environment and learn which actions can improve network performance.

**Basic working process:**

1. The agent observes the current network state.
2. It evaluates available actions.
3. It selects an action, such as choosing an alternative route.
4. The simulated network produces a new state.
5. The agent receives a reward based on network performance.
6. It updates its policy and learns from the result.

Possible reward factors:

- Lower latency.
- Reduced packet loss.
- Improved throughput.
- Better bandwidth utilisation.

The initial implementation will focus on simulation rather than automatically changing real network infrastructure.

---

## 4. System Architecture

The proposed system consists of six major stages:

1. **Network Data Collection:** Collect authorised network traffic information and performance metrics.
2. **Feature Extraction:** Convert collected information into structured features suitable for analysis.
3. **ML/DL Analysis:** Detect performance anomalies and classify supported security patterns.
4. **Agentic AI Investigation:** Analyse alerts and supporting evidence to explain possible causes.
5. **RL-Based Optimisation:** Evaluate network optimisation strategies inside a simulated environment.
6. **Frontend Dashboard:** Present network metrics, alerts, model predictions, AI explanations, and optimisation results.

### Overall Workflow

```text
       Network Environment
                |
                v
       Network Data Collection
                |
                v
         Feature Extraction
                |
                v
       Machine Learning Models
                |
          +-----+------+
          |            |
          v            v
   Performance      Security
   Anomalies        Analysis
          |            |
          +-----+------+
                |
                v
       Agentic AI Diagnosis
                |
                v
       Recommendations
                |
                v
      RL Network Optimisation
        (Simulation Based)
                |
                v
       NetSentinel AI Dashboard
```

---

## 5. Technology Stack

The following technologies are planned for the complete project.

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Animations | Framer Motion, GSAP |
| 3D Visualisation | Three.js, React Three Fiber, Drei |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Network Monitoring | Wireshark, TShark, Scapy |
| Network Testing | Ping, iPerf3 |
| Machine Learning | Scikit-learn, XGBoost |
| Deep Learning | PyTorch |
| Agentic AI | LangGraph, Gemini API (optional) |
| Reinforcement Learning | Q-Learning |
| Network Simulation | Mininet, Open vSwitch, Ryu |

---

# 6. Frontend Development

## Current Development Phase

The current focus is to build a complete, responsive, and interactive frontend for NetSentinel AI.

The frontend will act as the main interface through which users can monitor network activity, view analytics, investigate alerts, and explore optimisation results.

Initially, the frontend will use mock JSON data. Once the backend APIs and AI models are ready, the mock data will be replaced with actual API responses.

### Frontend Technology Stack

- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Recharts
- Lucide React
- Framer Motion
- Three.js (for selected visualisations)

## 7. Frontend Pages and Modules

The application will contain the following main modules.

### 7.1 Overview Dashboard

The main dashboard will provide a summary of the current network condition.

**Components:**
- Overall Network Health.
- Average Latency.
- Network Throughput.
- Packet Loss.
- Bandwidth Utilisation.
- Network Performance Graph.
- Recent Network Alerts.
- Protocol Distribution.
- AI-Generated Network Summary.

### 7.2 Live Monitoring

This page will display live or periodically refreshed network performance information.

**Components:**
- Live Network Status.
- Latency Monitoring.
- Jitter Monitoring.
- Throughput Monitoring.
- Packet Loss Monitoring.
- Bandwidth Utilisation.
- Traffic Volume Graph.
- Protocol Distribution.
- Network Traffic Table.
- Monitoring Start/Stop Controls.

### 7.3 Performance Analytics

This module will focus on understanding network performance over time.

**Components:**
- Performance Overview.
- Latency Trend Analysis.
- Throughput Analysis.
- Packet Loss Analysis.
- Bandwidth Usage Analysis.
- Historical Performance Graphs.
- Anomaly Detection Results.
- Anomaly Severity Indicators.
- Time-Based Filtering.

### 7.4 Security Centre

The Security Centre will provide an overview of potential security threats identified by the classification models.

**Components:**
- Security Overview.
- Threat Detection Summary.
- Normal vs Suspicious Traffic.
- Attack Category Distribution.
- Threat Severity.
- Detected Security Events.
- Model Prediction Results.
- Suspicious Traffic Details.
- Recent Security Alerts.

### 7.5 AI Diagnosis

This module will display the results of AI-powered network investigation.

**Components:**
- Selected Anomaly Details.
- Network Evidence.
- Possible Root Causes.
- AI Investigation Process.
- Diagnostic Explanation.
- Recommended Actions.
- Confidence or Evidence Indicators.
- Investigation History.

### 7.6 RL Network Simulator

This module will visualise the Reinforcement Learning-based network optimisation process.

**Components:**
- Network Topology Visualisation.
- Connected Nodes and Links.
- Available Network Routes.
- Selected Route.
- Current Network State.
- Latency Comparison.
- Throughput Comparison.
- Packet Loss Comparison.
- Reward Progress Graph.
- Before vs After Optimisation Results.

**Note:** Optimisation will initially be evaluated in a simulated environment.

### 7.7 Incident History

This page will maintain a structured view of previously detected network events.

**Components:**
- Incident List.
- Incident ID.
- Detection Time.
- Incident Category.
- Severity.
- Status.
- Related Network Metrics.
- Investigation Details.
- Incident Filtering and Search.

### 7.8 Settings

The settings module will provide basic application configuration.

**Components:**
- User Profile.
- Account Settings.
- Notification Preferences.
- Monitoring Preferences.
- Theme Preferences.
- Application Information.

---

# 8. Frontend Team Task Distribution

The frontend development work is divided among six team members. Each member is responsible for developing a particular module while following the same design system and component structure.

## Member 1 – Overview Dashboard

**Responsibility:** Develop the main dashboard.

Tasks:
- Create the overall dashboard layout.
- Develop network health summary cards.
- Display latency, throughput, packet loss, and bandwidth metrics.
- Create network performance charts.
- Display recent alerts.
- Add protocol distribution visualisation.
- Create the AI network summary section.
- Ensure the dashboard is responsive.

**Expected Deliverable:** A complete Overview Dashboard.

## Member 2 – Live Monitoring

**Responsibility:** Develop the live network monitoring interface.

Tasks:
- Create the Live Monitoring page.
- Design metric cards for live network statistics.
- Develop latency and jitter graphs.
- Develop throughput and packet loss graphs.
- Create network traffic tables.
- Display protocol-wise traffic distribution.
- Add monitoring controls.
- Implement periodic updates using mock data initially.

**Expected Deliverable:** A complete Live Monitoring interface.

## Member 3 – Performance Analytics

**Responsibility:** Develop the network performance analysis module.

Tasks:
- Create the Performance Analytics page.
- Design historical performance charts.
- Develop latency trend analysis.
- Develop throughput and bandwidth graphs.
- Create packet loss analysis.
- Display anomaly detection results.
- Add anomaly severity indicators.
- Implement time-based filters.

**Expected Deliverable:** A complete Performance Analytics interface.

## Member 4 – Security Centre and Incident History

**Responsibility:** Develop the security monitoring and incident management modules.

Tasks:
- Create the Security Centre page.
- Design security overview cards.
- Display normal and suspicious traffic statistics.
- Create attack category distribution charts.
- Develop threat severity indicators.
- Create security event tables.
- Develop the Incident History page.
- Add incident search and filtering.
- Display incident details and status.

**Expected Deliverable:** Complete Security Centre and Incident History pages.

## Member 5 – AI Diagnosis and RL Simulator

**Responsibility:** Develop the AI investigation and network optimisation interfaces.

Tasks:
- Create the AI Diagnosis page.
- Design the anomaly investigation interface.
- Display network evidence and possible root causes.
- Create the AI explanation section.
- Display recommended actions.
- Create the RL Simulator page.
- Design an interactive network topology.
- Visualise network routes.
- Display reward and performance comparison graphs.
- Show before-and-after optimisation results.

**Expected Deliverable:** Complete AI Diagnosis and RL Simulator interfaces.

## Member 6 – Shared Layout, Navigation and Integration

**Responsibility:** Develop the common application structure and integrate all frontend modules.

Tasks:
- Create the main sidebar.
- Develop the top navigation bar.
- Create shared dashboard layout components.
- Implement React Router navigation.
- Configure all application routes.
- Develop the Settings page.
- Implement reusable components.
- Maintain common design tokens.
- Integrate all six members' modules.
- Ensure consistent styling and responsiveness.
- Coordinate frontend API integration when backend development begins.

**Expected Deliverable:** A unified application structure with all frontend modules integrated.

---

# 9. Frontend Design Guidelines

All team members must follow the same visual design system to maintain consistency throughout the application.

### Design Theme

NetSentinel AI will use a clean, professional Network Operations Centre (NOC) dashboard design.

| Element | Colour |
|---|---|
| Main Background | `#F6F7F5` |
| Sidebar Background | `#242B29` |
| Primary Accent | `#527568` |
| Primary Text | `#26312D` |
| Secondary Text | `#737D79` |
| Card Background | `#FFFFFF` |
| Border | `#E4E8E5` |
| Warning | Muted Amber |
| Critical Alert | Restrained Red |

### Design Principles

- Maintain a clean and professional interface.
- Use consistent typography and spacing.
- Keep cards and charts visually organised.
- Use reusable components wherever possible.
- Use colours consistently for network status and severity.
- Avoid unnecessary animations and excessive visual effects.
- Ensure responsive layouts for desktop, tablet, and mobile.
- Maintain accessibility and readable contrast.

### Shared Components

The following components should be reusable across pages:

- Sidebar
- Navbar
- Page Header
- Metric Card
- Chart Card
- Data Table
- Status Badge
- Alert Card
- Filter Dropdown
- Date Range Selector
- Loading State
- Empty State

---

# 10. Frontend Project Structure

Suggested React project structure:

```text
NetSentinel-AI/
│
├── public/
│   ├── logo.svg
│   └── assets/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── MetricCard.jsx
│   │   │   ├── ChartCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── DataTable.jsx
│   │   │
│   │   └── layout/
│   │       ├── Sidebar.jsx
│   │       ├── Navbar.jsx
│   │       └── DashboardLayout.jsx
│   │
│   ├── pages/
│   │   ├── Overview.jsx
│   │   ├── LiveMonitoring.jsx
│   │   ├── PerformanceAnalytics.jsx
│   │   ├── SecurityCentre.jsx
│   │   ├── AIDiagnosis.jsx
│   │   ├── RLSimulator.jsx
│   │   ├── IncidentHistory.jsx
│   │   └── Settings.jsx
│   │
│   ├── data/
│   │   └── mockData.js
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── hooks/
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

The structure may be extended as the project grows. Each member should keep their module-specific components organised and reusable.

---

# 11. Frontend Development Workflow

The team will follow a modular development approach.

1. Set up the common React + Vite project.
2. Establish the design system and shared layout.
3. Create the sidebar and navigation.
4. Assign individual modules to team members.
5. Develop individual pages using mock data.
6. Test responsiveness and navigation.
7. Integrate all modules into the common application.
8. Replace mock data with backend API responses when available.
9. Test the complete frontend with the integrated backend.

### Git Collaboration

Recommended workflow:

- `main` – Stable integrated code.
- `frontend-dev` – Main frontend development branch.
- Individual feature branches for each member.

Suggested branch names:

```text
feature/overview-dashboard
feature/live-monitoring
feature/performance-analytics
feature/security-centre
feature/ai-diagnosis-rl
feature/layout-integration
```

Each member should commit their work to their feature branch and create a pull request for integration.

---

# 12. Planned Datasets and Models

The following datasets and models are planned for the AI components.

### Datasets

| Dataset | Purpose |
|---|---|
| CIC-IDS2017 | Primary dataset for network intrusion detection |
| UNSW-NB15 | Additional dataset for network security analysis |
| Live Network Metrics | Performance monitoring and anomaly detection |

### Machine Learning Models

| Model | Purpose |
|---|---|
| Isolation Forest | Network performance anomaly detection |
| Random Forest | Network traffic classification |
| XGBoost | Network traffic classification |
| FFNN | Deep learning-based traffic classification |
| Q-Learning | Network optimisation in simulation |

Dataset selection, feature engineering, training, and evaluation will be handled as part of the AI development phase.

---

# 13. Expected Outcome

The final objective is to develop a unified intelligent network monitoring platform that combines:

- Real-time network performance monitoring.
- Machine Learning-based anomaly detection.
- Network security traffic classification.
- Agentic AI-based investigation and diagnosis.
- Reinforcement Learning-based optimisation experiments.
- An interactive and informative web dashboard.

NetSentinel AI aims to demonstrate how traditional network monitoring can be enhanced through intelligent analysis, evidence-based diagnosis, and adaptive optimisation.

---

## 14. Project Scope and Limitations

- The project is intended for authorised network monitoring and analysis.
- Security classification is limited to the traffic patterns supported by the trained models.
- AI-generated diagnoses will be based on available evidence and should not be treated as guaranteed root causes.
- Reinforcement Learning optimisation will initially operate in a simulated environment.
- The frontend will initially use mock data until the backend APIs are integrated.
- Actual real-time performance depends on the network data collection setup and deployment environment.

---

**NetSentinel AI**

*Monitor. Detect. Understand. Optimise.*