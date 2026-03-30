import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Mock Data
  let businesses = [
    { id: "1", name: "Marondera General Store", type: "shop", licenseStatus: "compliant", lastPaymentDate: "2025-01-15", balance: 0 },
    { id: "2", name: "Blue Lagoon Bar", type: "bar", licenseStatus: "arrears", lastPaymentDate: "2024-11-20", balance: 450 },
    { id: "3", name: "Night Owl Club", type: "nightclub", licenseStatus: "compliant", lastPaymentDate: "2025-02-10", balance: 0 },
  ];

  let payments = [
    { id: "p1", businessId: "1", amount: 200, date: "2025-01-15", receiptNumber: "REC-001" },
    { id: "p2", businessId: "3", amount: 500, date: "2025-02-10", receiptNumber: "REC-002" },
  ];

  let resourceUsage = [
    { id: "r1", type: "fuel", quantity: 50, unit: "L", date: "2025-03-01", project: "Main Road Patching", user: "W Manomano" },
    { id: "r2", type: "cement", quantity: 20, unit: "bags", date: "2025-03-05", project: "Bridge Repair", user: "A Munashe" },
    { id: "r3", type: "Road Cones", quantity: 15, unit: "units", date: "2025-03-10", project: "CBD Road Marking", user: "M Mazvimba" },
    { id: "r4", type: "Men at Work Signs", quantity: 4, unit: "units", date: "2025-03-10", project: "CBD Road Marking", user: "J Mangwana" },
    { id: "r5", type: "Culverts", quantity: 10, unit: "sections", date: "2025-03-12", project: "Drainage Upgrade", user: "G Manomano" },
    { id: "r6", type: "Patching Material", quantity: 5, unit: "tons", date: "2025-03-15", project: "Pothole Repair - Ward 4", user: "W Manomano" },
  ];

  let investigations = [
    { id: "i1", title: "Fuel Siphoning Allegation", status: "open", findings: "Under investigation", recommendations: "Increase surveillance", date: "2025-03-25" },
    { id: "i2", title: "Ghost Worker Audit", status: "closed", findings: "3 ghost workers identified", recommendations: "Update payroll verification", date: "2025-03-10" },
  ];

  let audits = [
    { id: "a1", date: "2025-02-01", findings: "Minor leakage in market fees", leakageAmount: 120 },
    { id: "a2", date: "2025-03-01", findings: "Excellent compliance in industrial area", leakageAmount: 0 },
  ];

  let personnel = [
    { id: "1", name: "Wesley Manomano", username: "wmanoz", role: "Administrator", status: "Active" },
    { id: "2", name: "System Officer", username: "officer_1", role: "Loss Control Officer", status: "Active" }
  ];

  let fundingSources = [
    { 
      id: "f1", 
      name: "ZINARA Funding", 
      total: 500000, 
      spent: 320000, 
      usage: [
        { category: "Road Construction", amount: 200000 },
        { category: "Road Maintenance", amount: 100000 },
        { category: "Bridge Repairs", amount: 20000 },
      ]
    },
    { 
      id: "f2", 
      name: "Devolution Funds", 
      total: 800000, 
      spent: 450000, 
      usage: [
        { category: "Schools", amount: 150000 },
        { category: "Clinics", amount: 100000 },
        { category: "Water & Sanitation", amount: 120000 },
        { category: "Council Equipment", amount: 80000 },
      ]
    },
    { 
      id: "f3", 
      name: "Property Rates & Service Charges", 
      total: 300000, 
      spent: 280000, 
      usage: [
        { category: "Refuse Collection", amount: 80000 },
        { category: "Public Lighting", amount: 40000 },
        { category: "Water Provision", amount: 70000 },
        { category: "Sewer Management", amount: 50000 },
        { category: "General Operations", amount: 40000 },
      ]
    }
  ];

  // API Routes
  app.get("/api/businesses", (req, res) => res.json(businesses));
  app.get("/api/payments", (req, res) => res.json(payments));
  app.get("/api/resources", (req, res) => res.json(resourceUsage));
  app.get("/api/investigations", (req, res) => res.json(investigations));
  app.get("/api/audits", (req, res) => res.json(audits));
  app.get("/api/funding", (req, res) => res.json(fundingSources));
  app.get("/api/personnel", (req, res) => res.json(personnel));

  app.post("/api/personnel", (req, res) => {
    const { password, ...rest } = req.body;
    const newEntry = { 
      id: Math.random().toString(36).slice(2, 11),
      status: "Active",
      ...rest 
    };
    personnel.push({ ...newEntry, password }); // Store password in mock DB
    res.status(201).json(newEntry); // Return without password
  });

  app.post("/api/investigations", (req, res) => {
    const investigation = { 
      id: Math.random().toString(36).slice(2, 11),
      date: new Date().toISOString().split('T')[0],
      ...req.body 
    };
    investigations.push(investigation);
    res.status(201).json(investigation);
  });

  app.post("/api/businesses", (req, res) => {
    const business = { 
      id: `${businesses.length + 1}`, 
      licenseStatus: "arrears", 
      lastPaymentDate: new Date().toISOString().split("T")[0],
      balance: 0,
      ...req.body 
    };
    businesses.push(business);
    res.status(201).json(business);
  });

  app.post("/api/payments", (req, res) => {
    const payment = { id: `p${Date.now()}`, ...req.body };
    payments.push(payment);
    // Update business balance
    const business = businesses.find(b => b.id === payment.businessId);
    if (business) {
      business.balance = Math.max(0, business.balance - payment.amount);
      business.lastPaymentDate = payment.date;
      if (business.balance === 0) business.licenseStatus = "compliant";
    }
    res.status(201).json(payment);
  });

  app.post("/api/resources", (req, res) => {
    const usage = { id: `r${Date.now()}`, ...req.body };
    resourceUsage.push(usage);
    res.status(201).json(usage);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
