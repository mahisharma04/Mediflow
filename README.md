# MediFlow - Pharmaceutical Inventory Management System

MediFlow is a modern, AI-powered pharmaceutical inventory management system designed to streamline pharmacy operations, predict demand, and ensure regulatory compliance.

## 🚀 Features

### 1. **AI-Powered Demand Forecasting**
- Predicts future medicine demand for the next 30, 60, and 90 days.
- Uses linear regression and simple moving averages based on 180 days of synthetic dispensing history.
- Visualizes stock level projections with confidence intervals using Recharts.
- Automatically suggests reorder quantities and flags potential stockouts.

### 2. **Smart Expiry Cascade Planner**
- Intelligent consumption scheduling to minimize waste.
- Generates a day-by-day plan for sequencing batch dispensing (Soonest-to-Expire first).
- Visualizes expiry windows with a Gantt-style timeline.
- Includes a dispensing log system to track daily consumption against targets.

### 3. **Supplier Reliability Scoring**
- Comprehensive performance analytics for every supplier in the inventory.
- Scores suppliers (A-F) based on stockout rates, low stock frequency, and price consistency.
- Radar charts for multidimensional reliability analysis.

### 4. **Regulatory Compliance Watchdog**
- Live rules engine that monitors inventory against pharmaceutical regulations.
- Flags critical violations (e.g., cold-chain stockouts, expired stock) and high-priority warnings.
- Built-in acknowledgment and resolution tracking for compliance officers.

### 5. **Anomaly Detection Dashboard**
- Statistical outlier detection (z-score based) for identifying unusual patterns.
- Detects rapid stock declines, dead stock, price outliers, and coverage risks.
- Provides natural language insights into inventory health.

### 6. **Natural Language AI Commands**
- Talk to the Grok AI chatbot to mutate inventory directly.
- "Add 500 tablets of Metformin 850mg" or "Mark Omeprazole as restocked with 300 units".
- The AI parses the command and updates the SQLite database automatically.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React (Icons), Recharts (Visualizations)
- **Backend**: Express.js (Node.js)
- **Database**: SQLite3
- **Authentication**: JWT-based auth with bcrypt password hashing
- **State Management**: React Context API (Auth, Inventory, Toast)
- **Date Handling**: date-fns

---

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Medicine
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   JWT_SECRET=your_super_secret_key_here
   ```

4. **Start the Backend Server**
   ```bash
   node server/index.js
   ```
   *The server will initialize the SQLite database and seed it with demo data automatically.*

5. **Start the Frontend Development Server**
   ```bash
   npm run dev
   ```

6. **Access the App**
   Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Demo Credentials

Use these to explore the system with full administrative access:
- **Email**: `admin@mediflow.com`
- **Password**: `admin123`

---

## 📂 Project Structure

- `src/context/`: Context providers for global state (Inventory, Auth, Toast).
- `src/pages/`: Individual feature pages (Forecasting, Compliance, etc.).
- `src/utils/`: Core logic for forecasting, compliance checks, and anomaly detection.
- `server/`: Express backend and SQLite database configuration.
- `src/components/ui/`: Reusable, design-system-compliant UI components.

---

## 📝 License

This project is for demonstration purposes. All data generated is synthetic.
