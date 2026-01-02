const express = require("express");
const connectDB = require("./config/db");
const Application = require("./models/Application");

const statusOptions = ["Applied", "Interview", "Offer", "Rejected"];

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

connectDB();

// Add application
app.post("/applications", async (req, res) => {
  try {
    const { company, role, notes, salary } = req.body;
    
    if (!company || !role) {
      return res.redirect('/?error=' + encodeURIComponent('Company and role required'));
    }
    
    await Application.create({
      company: company.trim(),
      role: role.trim(),
      notes: notes?.trim() || "",
      salary: salary ? parseInt(salary) : null,
      appliedDate: new Date(),
      lastUpdated: new Date()
    });
    
    res.redirect('/?success=' + encodeURIComponent('Application added!'));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(error.message));
  }
});

// Update status
app.post("/applications/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { newStatus } = req.body;
    
    await Application.findByIdAndUpdate(id, { 
      status: newStatus,
      lastUpdated: new Date()
    });
    res.redirect('/?success=' + encodeURIComponent('Status updated!'));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(error.message));
  }
});

// Delete application permanently
app.post("/applications/:id/delete", async (req, res) => {
  try {
    const { id } = req.params;
    await Application.findByIdAndDelete(id);
    res.redirect('/?success=' + encodeURIComponent('Application deleted'));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(error.message));
  }
});

// Search applications
app.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim() === '') {
      return res.redirect('/');
    }
    
    const searchQuery = q.trim();
    const apps = await Application.find({
      company: { $regex: searchQuery, $options: 'i' }
    }).sort({ appliedDate: -1 });
    
    const title = `${searchQuery} Applications`;
    res.send(generateHTML(apps, title));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(error.message));
  }
});

// Filter by status
app.get("/status/:status", async (req, res) => {
  try {
    const { status } = req.params;
    const apps = await Application.find({ 
      status: status
    }).sort({ appliedDate: -1 });
    
    res.send(generateHTML(apps, `${status} Applications`));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(error.message));
  }
});

// Helper function to generate HTML
function generateHTML(apps, title = "Job Application Tracker") {
  // Calculate counts
  const counts = {
    Applied: apps.filter(a => a.status === "Applied").length,
    Interview: apps.filter(a => a.status === "Interview").length,
    Offer: apps.filter(a => a.status === "Offer").length,
    Rejected: apps.filter(a => a.status === "Rejected").length,
    Total: apps.length
  };

  // Generate cards HTML
  const cards = apps.map(app => `
    <div class="card ${app.status}">
      <div class="card-header">
        <h3>${app.company}</h3>
        <div class="card-meta">
          <span class="role">${app.role}</span>
          <span class="date">${new Date(app.appliedDate).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div class="card-body">
        <div class="status-badge ${app.status}">${app.status}</div>
        <p class="notes">${app.notes || "No notes"}</p>
        ${app.salary ? `<p class="salary">Salary: $${app.salary.toLocaleString()}</p>` : ''}
        
        <div class="card-actions">
          <!-- Status update form -->
          <form method="POST" action="/applications/${app._id}/status" class="status-form">
            <select name="newStatus" onchange="this.form.submit()">
              ${statusOptions.map(opt => 
                `<option value="${opt}" ${app.status === opt ? 'selected' : ''}>${opt}</option>`
              ).join('')}
            </select>
          </form>
          
          <!-- Delete button -->
          <form method="POST" action="/applications/${app._id}/delete" class="action-form">
            <button type="submit" class="btn-delete" 
                    onclick="return confirm('Permanently delete this application?')">
              Delete
            </button>
          </form>
        </div>
      </div>
    </div>
  `).join('') || '<p class="no-apps">No applications found.</p>';

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <title>${title} - Job Tracker</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
        background: #f8f9fa;
        line-height: 1.6;
        color: #333;
      }
      
      h1, h2, h3 {
        color: #2c3e50;
        margin-bottom: 1rem;
      }
      
      .page-title {
        font-size: 2.5rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        color: #2c3e50;
      }
      
      .page-subtitle {
        color: #6c757d;
        font-size: 1.1rem;
        margin-bottom: 1.5rem;
      }
      
      .header {
        background: white;
        padding: 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        margin-bottom: 2rem;
      }
      
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin: 2rem 0;
      }
      
      .stat-card {
        background: white;
        padding: 1.5rem;
        border-radius: 10px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        text-align: center;
        border-top: 4px solid;
        transition: transform 0.2s;
      }
      
      .stat-card:hover {
        transform: translateY(-2px);
      }
      
      .stat-card.Applied { border-color: #28a745; }
      .stat-card.Interview { border-color: #ffc107; }
      .stat-card.Offer { border-color: #17a2b8; }
      .stat-card.Rejected { border-color: #dc3545; }
      .stat-card.Total { border-color: #6c757d; }
      
      .stat-card h3 {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
      }
      
      .add-form {
        background: white;
        padding: 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        margin-bottom: 2rem;
      }
      
      .form-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1rem;
        margin-bottom: 1rem;
      }
      
      input, textarea, select {
        padding: 0.75rem;
        border: 1px solid #dee2e6;
        border-radius: 6px;
        font-size: 1rem;
        width: 100%;
        transition: border-color 0.2s;
      }
      
      input:focus, textarea:focus, select:focus {
        outline: none;
        border-color: #007bff;
        box-shadow: 0 0 0 3px rgba(0,123,255,0.1);
      }
      
      button {
        padding: 0.75rem 1.5rem;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 1rem;
        cursor: pointer;
        transition: background 0.2s;
      }
      
      button:hover {
        background: #0056b3;
      }
      
      .btn-delete {
        background: #dc3545;
      }
      
      .btn-delete:hover {
        background: #c82333;
      }
      
      .cards-container {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 1.5rem;
      }
      
      .card {
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        overflow: hidden;
        transition: transform 0.2s;
      }
      
      .card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      }
      
      .card-header {
        padding: 1.5rem;
        border-bottom: 1px solid #f1f3f4;
      }
      
      .card-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 0.5rem;
        font-size: 0.9rem;
        color: #6c757d;
      }
      
      .card-body {
        padding: 1.5rem;
      }
      
      .status-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 500;
        margin-bottom: 1rem;
      }
      
      .status-badge.Applied { background: #d4edda; color: #155724; }
      .status-badge.Interview { background: #fff3cd; color: #856404; }
      .status-badge.Offer { background: #d1ecf1; color: #0c5460; }
      .status-badge.Rejected { background: #f8d7da; color: #721c24; }
      
      .salary {
        color: #28a745;
        font-weight: 500;
        margin: 0.5rem 0;
      }
      
      .card-actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 1rem;
        flex-wrap: wrap;
      }
      
      .status-form, .action-form {
        margin: 0;
      }
      
      .action-form button {
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
      }
      
      .alert {
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1.5rem;
        font-weight: 500;
      }
      
      .alert-error {
        background: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
      }
      
      .alert-success {
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
      }
      
      .nav-links {
        display: flex;
        gap: 1rem;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
      }
      
      .nav-link {
        padding: 0.5rem 1rem;
        background: white;
        border-radius: 6px;
        text-decoration: none;
        color: #007bff;
        border: 1px solid #dee2e6;
        transition: all 0.2s;
      }
      
      .nav-link:hover {
        background: #007bff;
        color: white;
        border-color: #007bff;
      }
      
      .search-box {
        margin-bottom: 1.5rem;
      }
      
      .search-form {
        display: flex;
        gap: 0.5rem;
      }
      
      @media (max-width: 768px) {
        body {
          padding: 10px;
        }
        
        .cards-container {
          grid-template-columns: 1fr;
        }
        
        .form-grid {
          grid-template-columns: 1fr;
        }
        
        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      
      @media (max-width: 480px) {
        .stats-grid {
          grid-template-columns: 1fr;
        }
        
        .card-actions {
          flex-direction: column;
        }
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1 class="page-title">${title}</h1>
      
      ${title.toLowerCase().includes('search') ? '' : `
        <div class="page-subtitle">
          ${apps.length} application${apps.length !== 1 ? 's' : ''} • 
          Last updated: ${new Date().toLocaleDateString()}
        </div>
      `}
      
      <div class="nav-links">
        <a href="/" class="nav-link">All Applications</a>
        ${statusOptions.map(status => 
          `<a href="/status/${status}" class="nav-link">${status}</a>`
        ).join('')}
      </div>
      
      <div class="search-box">
        <form action="/search" method="GET" class="search-form">
          <input type="text" name="q" placeholder="Search company..." style="flex: 1;">
          <button type="submit">Search</button>
        </form>
      </div>
      
      ${global.queryError ? `<div class="alert alert-error">Error: ${global.queryError}</div>` : ''}
      ${global.querySuccess ? `<div class="alert alert-success">${global.querySuccess}</div>` : ''}
      
      <div class="stats-grid">
        <div class="stat-card Applied">
          <h3>${counts.Applied}</h3>
          <p>Applied</p>
        </div>
        <div class="stat-card Interview">
          <h3>${counts.Interview}</h3>
          <p>Interview</p>
        </div>
        <div class="stat-card Offer">
          <h3>${counts.Offer}</h3>
          <p>Offer</p>
        </div>
        <div class="stat-card Rejected">
          <h3>${counts.Rejected}</h3>
          <p>Rejected</p>
        </div>
        <div class="stat-card Total">
          <h3>${counts.Total}</h3>
          <p>Total</p>
        </div>
      </div>
    </div>
    
    <div class="add-form">
      <h2>Add New Application</h2>
      <form method="POST" action="/applications">
        <div class="form-grid">
          <input name="company" placeholder="Company *" required>
          <input name="role" placeholder="Role *" required>
          <input type="number" name="salary" placeholder="Expected Salary">
          <textarea name="notes" placeholder="Notes (optional)" rows="2"></textarea>
        </div>
        <button type="submit">Add Application</button>
      </form>
    </div>
    
    <h2>Your Applications (${counts.Total})</h2>
    <div class="cards-container">
      ${cards}
    </div>
  </body>
  </html>
  `;
}

// Main page
app.get("/", async (req, res) => {
  try {
    // Handle query parameters
    if (req.query.error) global.queryError = req.query.error;
    if (req.query.success) global.querySuccess = req.query.success;
    
    const apps = await Application.find({}).sort({ appliedDate: -1 });
    res.send(generateHTML(apps));
    
    // Clear messages after displaying
    delete global.queryError;
    delete global.querySuccess;
  } catch (error) {
    res.send(`<h1>Error: ${error.message}</h1>`);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));