import { daysBetween } from '../utils/dateUtils';
import { startOfToday } from 'date-fns';

export const COMPLIANCE_RULES = [
  {
    id: "RULE_001",
    name: "Near-Expiry Stock Alert",
    description: "Medicines expiring within 30 days must have a disposal plan logged",
    severity: "HIGH",
    category: "Expiry Management",
    check: (medicine) => {
      const daysToExpiry = daysBetween(startOfToday(), medicine.expiry);
      return daysToExpiry <= 30 && daysToExpiry > 0;
    },
    requiredAction: "Log disposal plan or confirm will be consumed before expiry",
    icon: "CalendarX"
  },
  {
    id: "RULE_002",
    name: "Expired Stock Present",
    description: "No expired medicines should remain in active inventory",
    severity: "CRITICAL",
    category: "Expiry Management",
    check: (medicine) => new Date(medicine.expiry) < startOfToday(),
    requiredAction: "Remove from inventory immediately and log disposal",
    icon: "XOctagon"
  },
  {
    id: "RULE_003",
    name: "Cold Chain Medicine Low Stock",
    description: "Cold-chain medicines (Insulin Glargine, biologics) at low stock require priority reorder",
    severity: "HIGH",
    category: "Storage & Handling",
    check: (medicine) => {
      const coldChainMedicines = ["Insulin Glargine"];
      return coldChainMedicines.some(name => medicine.name.includes(name.split(" ")[0])) 
        && medicine.status === "Low Stock";
    },
    requiredAction: "Initiate emergency reorder with cold-chain certified supplier",
    icon: "Thermometer"
  },
  {
    id: "RULE_004",
    name: "Antibiotic Stock Depletion Risk",
    description: "Antibiotics at low or zero stock pose infection control risk",
    severity: "HIGH",
    category: "Therapeutic Coverage",
    check: (medicine) => medicine.category === "Antibiotics" && 
      (medicine.status === "Low Stock" || medicine.status === "Out of Stock"),
    requiredAction: "Reorder immediately — antibiotic coverage gap is a patient safety risk",
    icon: "ShieldAlert"
  },
  {
    id: "RULE_005",
    name: "Cardiovascular Medicine Stockout",
    description: "Cardiovascular medicines must maintain continuous supply",
    severity: "CRITICAL",
    category: "Therapeutic Coverage",
    check: (medicine) => medicine.category === "Cardiovascular" && 
      medicine.status === "Out of Stock",
    requiredAction: "Emergency restock required — patient safety critical medication",
    icon: "HeartPulse"
  },
  {
    id: "RULE_006",
    name: "Insulin Low Stock",
    description: "Insulin products below 50 units require immediate reorder",
    severity: "CRITICAL",
    category: "Storage & Handling",
    check: (medicine) => medicine.name.toLowerCase().includes("insulin") && medicine.quantity < 50,
    requiredAction: "Immediate reorder with verified cold-chain supplier required",
    icon: "Syringe"
  },
  {
    id: "RULE_007",
    name: "Single Supplier Dependency",
    description: "Any medicine category with all supply from one supplier poses risk",
    severity: "MEDIUM",
    category: "Supply Chain Risk",
    check: (medicine, allMedicines) => {
      const sameCategory = allMedicines.filter(m => m.category === medicine.category);
      const suppliers = [...new Set(sameCategory.map(m => m.supplier))];
      return suppliers.length === 1 && sameCategory.length >= 2;
    },
    requiredAction: "Diversify suppliers for this category to reduce supply chain risk",
    icon: "Network"
  },
  {
    id: "RULE_008",
    name: "Antidiabetic Coverage Gap",
    description: "Both Metformin and Insulin must be available simultaneously",
    severity: "HIGH",
    category: "Therapeutic Coverage",
    check: (medicine, allMedicines) => {
      if (!["Antidiabetics", "Endocrine"].includes(medicine.category)) return false;
      const metformin = allMedicines.find(m => m.name.includes("Metformin"));
      const insulin = allMedicines.find(m => m.name.includes("Insulin"));
      return (metformin?.status !== "In Stock") || (insulin?.status !== "In Stock");
    },
    requiredAction: "Ensure complete antidiabetic coverage — both Metformin and Insulin required",
    icon: "Activity"
  }
];
