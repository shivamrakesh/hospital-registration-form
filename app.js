const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(express.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Database connection established successfully."))
    .catch((error) => console.error("Database connection failure:", error));

const patientSchema = new mongoose.Schema({
    studentName: { type: String, required: true },
    dateOfAdmission: { type: String, required: true },
    rollno: { type: String, required: true }
});

const Patient = mongoose.model("Patient", patientSchema);

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/register", async (req, res) => {
    try {
        const patientData = new Patient({
            studentName: req.body.studentName,
            dateOfAdmission: req.body.dateOfAdmission,
            rollno: req.body.rollno
        });

        await patientData.save();
        
        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Submission Success</title>
                <style>
                    body { 
                        font-family: 'Inter', BlinkMacSystemFont, sans-serif; 
                        background-color: #0b0f19;
                        background-image: radial-gradient(circle at top right, #1e1b4b, transparent);
                        display: flex; 
                        justify-content: center; 
                        align-items: center; 
                        height: 100vh; 
                        margin: 0; 
                        color: #f1f5f9; 
                    }
                    .neon-box { 
                        background: #111827; 
                        padding: 45px 35px; 
                        border-radius: 12px; 
                        border-top: 4px solid #06b6d4; 
                        text-align: center; 
                        max-width: 400px; 
                        width: 85%; 
                        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); 
                    }
                    .status-circle { 
                        font-size: 32px; 
                        color: #06b6d4; 
                        border: 3px solid #06b6d4;
                        width: 70px;
                        height: 70px;
                        line-height: 64px;
                        border-radius: 50%;
                        margin: 0 auto 25px auto;
                        box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                    }
                    h3 { margin: 0 0 12px 0; color: #ffffff; font-size: 22px; letter-spacing: 0.5px; }
                    p { color: #94a3b8; font-size: 14px; margin-bottom: 35px; line-height: 1.6; }
                    .btn-link { 
                        display: block; 
                        background: #06b6d4; 
                        color: #0b0f19; 
                        text-decoration: none; 
                        font-weight: 700; 
                        padding: 12px; 
                        border-radius: 6px; 
                        text-transform: uppercase;
                        font-size: 13px;
                        letter-spacing: 1px;
                        transition: all 0.2s ease;
                    }
                    .btn-link:hover { 
                        background: #22d3ee; 
                        box-shadow: 0 0 20px rgba(34, 211, 238, 0.4);
                        transform: translateY(-1px);
                    }
                </style>
            </head>
            <body>
                <div class="neon-box">
                    <div class="status-circle">✓</div>
                    <h3>Submission Complete</h3>
                    <p>The record for <b>${req.body.studentName}</b> has been successfully pushed into the cluster repository.</p>
                    <a href="/" class="btn-link">Return To Form</a>
                </div>
            </body>
            </html>
        `);
    } catch (err) {
        res.status(500).send("Database Write Error: " + err.message);
    }
});

app.get("/students", async (req, res) => {
    try {
        const records = await Patient.find({});
        
        let outputRows = "";
        records.forEach((item, i) => {
            outputRows += `
                <tr class="data-row">
                    <td class="col-id">${i + 1}</td>
                    <td class="col-name">${item.studentName}</td>
                    <td><span class="date-chip">${item.dateOfAdmission}</span></td>
                    <td><span class="status-pill">${item.rollno}</span></td>
                </tr>
            `;
        });

        if (records.length === 0) {
            outputRows = `<tr><td colspan="4" class="empty-state">No current terminal logs found in database.</td></tr>`;
        }

        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>System Console Logs</title>
                <style>
                    body { 
                        font-family: 'Inter', BlinkMacSystemFont, sans-serif; 
                        background: #0b0f19; 
                        margin: 0; 
                        padding: 50px 25px; 
                        color: #e2e8f0; 
                    }
                    .panel-container { 
                        background: #111827; 
                        padding: 35px; 
                        border-radius: 16px; 
                        border: 1px solid #1e293b; 
                        max-width: 1000px; 
                        margin: 0 auto;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.6);
                    }
                    .panel-header { 
                        display: flex; 
                        justify-content: space-between; 
                        align-items: center; 
                        border-bottom: 1px solid #1e293b; 
                        padding-bottom: 25px; 
                        margin-bottom: 25px; 
                    }
                    h2 { 
                        margin: 0; 
                        font-size: 22px; 
                        font-weight: 600; 
                        color: #ffffff; 
                        border-left: 4px solid #06b6d4;
                        padding-left: 12px;
                    }
                    .action-btn { 
                        background: transparent; 
                        color: #06b6d4; 
                        text-decoration: none; 
                        padding: 10px 20px; 
                        border-radius: 6px; 
                        font-weight: 600; 
                        font-size: 13px; 
                        border: 1px solid #06b6d4; 
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        transition: all 0.2s ease; 
                    }
                    .action-btn:hover { 
                        background: rgba(6, 182, 212, 0.1);
                        box-shadow: 0 0 15px rgba(6, 182, 212, 0.2);
                    }
                    .wrapper-table { overflow-x: auto; }
                    table { width: 100%; border-collapse: collapse; text-align: left; }
                    th { 
                        color: #64748b; 
                        font-size: 12px; 
                        font-weight: 600; 
                        padding: 15px; 
                        border-bottom: 1px solid #1e293b; 
                        text-transform: uppercase; 
                        letter-spacing: 1px; 
                    }
                    td { padding: 16px 15px; border-bottom: 1px solid #1e293b; color: #cbd5e1; font-size: 14px; }
                    .data-row:hover td { background: #1f2937; }
                    .col-id { color: #06b6d4; font-weight: 700; }
                    .col-name { font-weight: 500; color: #ffffff; }
                    .date-chip { 
                        color: #94a3b8; 
                        font-size: 13px; 
                    }
                    .status-pill { 
                        background: #1e293b; 
                        border: 1px solid #334155; 
                        color: #38bdf8; 
                        padding: 4px 12px; 
                        border-radius: 4px; 
                        font-size: 12px; 
                        font-weight: 600; 
                    }
                    .empty-state { text-align: center; color: #475569; padding: 40px 0; font-style: italic; }
                </style>
            </head>
            <body>
                <div class="panel-container">
                    <div class="panel-header">
                        <h2>Central Data Log Registry</h2>
                        <a href="/" class="action-btn">New Entry</a>
                    </div>
                    <div class="wrapper-table">
                        <table>
                            <thead>
                                <tr>
                                    <th style="width: 10%">Index</th>
                                    <th style="width: 40%">Subject Identity</th>
                                    <th style="width: 25%">Log Date</th>
                                    <th style="width: 25%">Reference Code</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${outputRows}
                            </tbody>
                        </table>
                    </div>
                </div>
            </body>
            </html>
        `);
    } catch (error) {
        res.status(500).send("Data Pipeline Interrupted: " + error.message);
    }
});

app.listen(3000, () => {
    console.log("Server operating on port 3000");
});
