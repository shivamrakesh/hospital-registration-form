const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/register", (req, res) => {
    const patientData = `Name: ${req.body.studentName}, Date: ${req.body.dateOfAdmission}, Illness: ${req.body.rollno}\n`;
    fs.appendFileSync("student_registry.txt", patientData);
    res.send(`
        <div style="font-family: 'Segoe UI', sans-serif; text-align: center; background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 50%, #eff6ff 100%); min-height: 100vh; display: flex; justify-content: center; align-items: center; margin:0;">
            <div style="background: white; padding: 40px; border-radius: 16px; box-shadow: 0 10px 30px rgba(43, 108, 176, 0.1); max-width: 400px; width: 100%;">
                <div style="font-size: 3rem; margin-bottom: 15px;">✅</div>
                <h3 style="color: #1e40af; margin-bottom: 25px; font-size: 1.4rem;">${req.body.studentName} Registered Successfully!</h3>
                <a href="/" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; transition: 0.2s; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);">Go back to main page</a>
            </div>
        </div>
    `);
});

app.get("/students", (req, res) => {
    if (fs.existsSync("student_registry.txt")) {
        const rawData = fs.readFileSync("student_registry.txt", "utf8");
        const lines = rawData.split("\n").filter(line => line.trim() !== "");
        
        let tableRows = "";
        lines.forEach(line => {
            if (line.includes("undefined")) return;

            let name = "-", date = "-", illness = "-";
            
            const nameMatch = line.match(/Name:\s*([^,]+)/);
            const dateMatch = line.match(/Date:\s*([^,]+)/);
            const illnessMatch = line.match(/Illness:\s*(.+)/) || line.match(/Roll No:\s*(.+)/);

            if (nameMatch) name = nameMatch[1].trim();
            if (dateMatch) date = dateMatch[1].trim();
            if (illnessMatch) illness = illnessMatch[1].trim();

            tableRows += `
                <tr style="border-bottom: 1px solid #e2e8f0; transition: background 0.2s;">
                    <td style="padding: 14px 15px; font-weight: 500; color: #1e293b;">${name}</td>
                    <td style="padding: 14px 15px; color: #64748b;">${date}</td>
                    <td style="padding: 14px 15px;"><span style="background-color: #e0f2fe; color: #0369a1; padding: 6px 12px; border-radius: 6px; font-size: 0.85rem; font-weight: 600;">${illness}</span></td>
                </tr>
            `;
        });

        res.send(`
            <div style="font-family: 'Segoe UI', sans-serif; background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 50%, #eff6ff 100%); min-height: 100vh; padding: 40px 20px; display: flex; flex-direction: column; align-items: center; margin:0; box-sizing: border-box;">
                <div style="background: white; padding: 35px; border-radius: 16px; box-shadow: 0 10px 30px rgba(43, 108, 176, 0.1); max-width: 700px; width: 100%;">
                    <h2 style="color: #1e40af; margin-top: 0; border-bottom: 2px solid #f1f5f9; padding-bottom: 15px; text-align: center; font-weight: 700;">🏥 Registered Patients List</h2>
                    <div style="overflow-x: auto; margin: 20px 0; border-radius: 8px; border: 1px solid #e2e8f0;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left;">
                            <thead>
                                <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                                    <th style="padding: 14px 15px; color: #475569; font-weight: 600;">Patient Name</th>
                                    <th style="padding: 14px 15px; color: #475569; font-weight: 600;">Admission Date</th>
                                    <th style="padding: 14px 15px; color: #475569; font-weight: 600;">Illness / Detail</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tableRows ? tableRows : '<tr><td colspan="3" style="text-align:center; padding:20px; color:#94a3b8;">No valid records found.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                    <div style="text-align: center; margin-top: 25px;">
                        <a href="/" style="color: #2563eb; text-decoration: none; font-weight: 600; font-size: 0.95rem;">← Go back to main page</a>
                    </div>
                </div>
            </div>
        `);
    } else {
        res.send(`
            <div style="font-family: 'Segoe UI', sans-serif; background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 50%, #eff6ff 100%); min-height: 100vh; display: flex; justify-content: center; align-items: center; margin:0;">
                <div style="background: white; padding: 40px; border-radius: 16px; box-shadow: 0 10px 30px rgba(43, 108, 176, 0.1); text-align: center; max-width: 400px; width: 100%;">
                    <h2 style="color: #64748b; margin-bottom: 20px; font-weight: 600;">No patients registered yet.</h2>
                    <a href="/" style="color: #2563eb; text-decoration: none; font-weight: 600;">← Go back to main page</a>
                </div>
            </div>
        `);
    }
});

app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});