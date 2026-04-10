import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'mediflow.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create Users Table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT DEFAULT 'User'
        )
      `);

      // Create Medicines Table
      db.run(`
        CREATE TABLE IF NOT EXISTS medicines (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          quantity INTEGER NOT NULL,
          unit TEXT NOT NULL,
          price REAL NOT NULL,
          expiry TEXT NOT NULL,
          supplier TEXT NOT NULL,
          batchNumber TEXT NOT NULL,
          description TEXT,
          status TEXT NOT NULL
        )
      `);

      // Create Activity Table
      db.run(`
        CREATE TABLE IF NOT EXISTS activity (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          medicineName TEXT NOT NULL,
          medicineId TEXT NOT NULL,
          timestamp TEXT NOT NULL,
          details TEXT
        )
      `);

      // Add Admin User if not exists
      const adminEmail = 'admin@mediflow.com';
      db.get('SELECT * FROM users WHERE email = ?', [adminEmail], async (err, row) => {
        if (!row) {
          const hashedPassword = await bcrypt.hash('admin123', 10);
          db.run(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Admin', adminEmail, hashedPassword, 'Admin']
          );
        }
      });

      // Seed Medicines if empty
      db.get('SELECT count(*) as count FROM medicines', (err, row) => {
        if (row && row.count === 0) {
          const DEFAULT_MEDICINES = [
            { id: "med_001", name: "Amoxicillin 500mg", category: "Antibiotics", quantity: 1200, unit: "Capsules", price: 0.45, expiry: "2026-08-15", supplier: "PharmaCorp", batchNumber: "BATCH-2024-001", description: "Broad-spectrum penicillin antibiotic for bacterial infections", status: "In Stock" },
            { id: "med_002", name: "Paracetamol 500mg", category: "Analgesics", quantity: 3500, unit: "Tablets", price: 0.12, expiry: "2027-03-20", supplier: "MediSupply", batchNumber: "BATCH-2024-002", description: "Common analgesic and antipyretic for pain and fever relief", status: "In Stock" },
            { id: "med_003", name: "Metformin 850mg", category: "Antidiabetics", quantity: 80, unit: "Tablets", price: 0.30, expiry: "2026-11-10", supplier: "HealthPlus", batchNumber: "BATCH-2024-003", description: "First-line medication for type 2 diabetes management", status: "Low Stock" },
            { id: "med_004", name: "Atorvastatin 20mg", category: "Cardiovascular", quantity: 450, unit: "Tablets", price: 0.75, expiry: "2026-06-30", supplier: "PharmaCorp", batchNumber: "BATCH-2024-004", description: "Statin medication for lowering cholesterol levels", status: "In Stock" },
            { id: "med_005", name: "Omeprazole 20mg", category: "Gastrointestinal", quantity: 0, unit: "Capsules", price: 0.55, expiry: "2026-09-05", supplier: "MediSupply", batchNumber: "BATCH-2024-005", description: "Proton pump inhibitor for acid reflux and ulcers", status: "Out of Stock" },
            { id: "med_006", name: "Amlodipine 5mg", category: "Cardiovascular", quantity: 60, unit: "Tablets", price: 0.40, expiry: "2027-01-15", supplier: "GlobalMeds", batchNumber: "BATCH-2024-006", description: "Calcium channel blocker for hypertension treatment", status: "Low Stock" },
            { id: "med_007", name: "Ibuprofen 400mg", category: "Analgesics", quantity: 2800, unit: "Tablets", price: 0.18, expiry: "2027-05-22", supplier: "HealthPlus", batchNumber: "BATCH-2024-007", description: "NSAID used for pain, inflammation and fever reduction", status: "In Stock" },
            { id: "med_008", name: "Ciprofloxacin 250mg", category: "Antibiotics", quantity: 320, unit: "Tablets", price: 0.60, expiry: "2026-12-01", supplier: "PharmaCorp", batchNumber: "BATCH-2024-008", description: "Fluoroquinolone antibiotic for urinary and respiratory infections", status: "In Stock" },
            { id: "med_009", name: "Salbutamol Inhaler", category: "Respiratory", quantity: 45, unit: "Inhalers", price: 8.50, expiry: "2026-07-18", supplier: "RespiCare", batchNumber: "BATCH-2024-009", description: "Bronchodilator for asthma and COPD relief", status: "Low Stock" },
            { id: "med_010", name: "Losartan 50mg", category: "Cardiovascular", quantity: 900, unit: "Tablets", price: 0.35, expiry: "2027-02-28", supplier: "GlobalMeds", batchNumber: "BATCH-2024-010", description: "Angiotensin receptor blocker for hypertension", status: "In Stock" },
            { id: "med_011", name: "Cetirizine 10mg", category: "Antihistamines", quantity: 1100, unit: "Tablets", price: 0.20, expiry: "2027-04-10", supplier: "MediSupply", batchNumber: "BATCH-2024-011", description: "Second-generation antihistamine for allergy relief", status: "In Stock" },
            { id: "med_012", name: "Fluoxetine 20mg", category: "Antidepressants", quantity: 0, unit: "Capsules", price: 0.90, expiry: "2026-10-25", supplier: "HealthPlus", batchNumber: "BATCH-2024-012", description: "SSRI antidepressant for depression and anxiety disorders", status: "Out of Stock" },
            { id: "med_013", name: "Azithromycin 500mg", category: "Antibiotics", quantity: 180, unit: "Tablets", price: 1.20, expiry: "2026-08-30", supplier: "PharmaCorp", batchNumber: "BATCH-2024-013", description: "Macrolide antibiotic for respiratory and skin infections", status: "In Stock" },
            { id: "med_014", name: "Insulin Glargine", category: "Antidiabetics", quantity: 35, unit: "Vials", price: 28.00, expiry: "2026-05-15", supplier: "BioMed", batchNumber: "BATCH-2024-014", description: "Long-acting insulin analog for diabetes management", status: "Low Stock" },
            { id: "med_015", name: "Prednisolone 5mg", category: "Corticosteroids", quantity: 600, unit: "Tablets", price: 0.25, expiry: "2027-06-20", supplier: "GlobalMeds", batchNumber: "BATCH-2024-015", description: "Corticosteroid for inflammation and immune suppression", status: "In Stock" },
            { id: "med_016", name: "Warfarin 5mg", category: "Anticoagulants", quantity: 75, unit: "Tablets", price: 0.50, expiry: "2026-09-12", supplier: "BioMed", batchNumber: "BATCH-2024-016", description: "Anticoagulant for blood clot prevention", status: "Low Stock" },
            { id: "med_017", name: "Dexamethasone 4mg", category: "Corticosteroids", quantity: 240, unit: "Tablets", price: 0.65, expiry: "2026-11-20", supplier: "PharmaCorp", batchNumber: "BATCH-2024-017", description: "Potent corticosteroid for severe inflammation and allergic reactions", status: "In Stock" },
            { id: "med_018", name: "Pantoprazole 40mg", category: "Gastrointestinal", quantity: 500, unit: "Tablets", price: 0.35, expiry: "2027-01-05", supplier: "MediSupply", batchNumber: "BATCH-2024-018", description: "PPI for gastroesophageal reflux disease and stomach ulcers", status: "In Stock" },
            { id: "med_019", name: "Montelukast 10mg", category: "Respiratory", quantity: 420, unit: "Tablets", price: 0.80, expiry: "2027-03-15", supplier: "RespiCare", batchNumber: "BATCH-2024-019", description: "Leukotriene receptor antagonist for asthma and allergic rhinitis", status: "In Stock" },
            { id: "med_020", name: "Clopidogrel 75mg", category: "Cardiovascular", quantity: 55, unit: "Tablets", price: 1.10, expiry: "2026-08-01", supplier: "GlobalMeds", batchNumber: "BATCH-2024-020", description: "Antiplatelet drug for prevention of heart attack and stroke", status: "Low Stock" },
            { id: "med_021", name: "Lisinopril 10mg", category: "Cardiovascular", quantity: 1500, unit: "Tablets", price: 0.25, expiry: "2026-04-20", supplier: "GlobalMeds", batchNumber: "BATCH-2024-021", description: "ACE inhibitor for high blood pressure and heart failure", status: "In Stock" },
            { id: "med_022", name: "Gabapentin 300mg", category: "Neurological", quantity: 800, unit: "Capsules", price: 0.65, expiry: "2026-05-10", supplier: "HealthPlus", batchNumber: "BATCH-2024-022", description: "Medication for nerve pain and seizures", status: "In Stock" },
            { id: "med_023", name: "Sertraline 50mg", category: "Psychiatric", quantity: 120, unit: "Tablets", price: 0.85, expiry: "2026-04-15", supplier: "MediSupply", batchNumber: "BATCH-2024-023", description: "SSRI for depression and anxiety", status: "In Stock" },
            { id: "med_024", name: "Levothyroxine 50mcg", category: "Endocrine", quantity: 2000, unit: "Tablets", price: 0.15, expiry: "2027-08-01", supplier: "GlobalMeds", batchNumber: "BATCH-2024-024", description: "Thyroid hormone replacement", status: "In Stock" },
            { id: "med_025", name: "Furosemide 40mg", category: "Cardiovascular", quantity: 45, unit: "Tablets", price: 0.10, expiry: "2026-04-30", supplier: "BioMed", batchNumber: "BATCH-2024-025", description: "Diuretic for edema and hypertension", status: "Low Stock" },
            { id: "med_026", name: "Alprazolam 0.5mg", category: "Psychiatric", quantity: 300, unit: "Tablets", price: 1.25, expiry: "2026-12-15", supplier: "MediSupply", batchNumber: "BATCH-2024-026", description: "Benzodiazepine for anxiety and panic disorders", status: "In Stock" },
            { id: "med_027", name: "Prednisone 20mg", category: "Corticosteroids", quantity: 15, unit: "Tablets", price: 0.45, expiry: "2026-05-05", supplier: "PharmaCorp", batchNumber: "BATCH-2024-027", description: "Steroid for inflammation and immune response", status: "Low Stock" },
            { id: "med_028", name: "Hydrochlorothiazide 25mg", category: "Cardiovascular", quantity: 2200, unit: "Tablets", price: 0.08, expiry: "2027-10-10", supplier: "HealthPlus", batchNumber: "BATCH-2024-028", description: "Diuretic for hypertension", status: "In Stock" },
            { id: "med_029", name: "Meloxicam 15mg", category: "Analgesics", quantity: 600, unit: "Tablets", price: 0.70, expiry: "2026-11-20", supplier: "MediSupply", batchNumber: "BATCH-2024-029", description: "NSAID for arthritis pain", status: "In Stock" },
            { id: "med_030", name: "Spironolactone 25mg", category: "Cardiovascular", quantity: 0, unit: "Tablets", price: 0.40, expiry: "2026-07-01", supplier: "GlobalMeds", batchNumber: "BATCH-2024-030", description: "Potassium-sparing diuretic", status: "Out of Stock" },
          ];

          const stmt = db.prepare('INSERT INTO medicines (id, name, category, quantity, unit, price, expiry, supplier, batchNumber, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
          DEFAULT_MEDICINES.forEach(m => {
            stmt.run([m.id, m.name, m.category, m.quantity, m.unit, m.price, m.expiry, m.supplier, m.batchNumber, m.description, m.status]);
          });
          stmt.finalize();
        }
      });

      resolve();
    });
  });
};

export { db, initDb };
