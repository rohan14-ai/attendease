
let subjects = JSON.parse(localStorage.getItem("subjects")) || [];

function saveData() {
    localStorage.setItem("subjects", JSON.stringify(subjects));
}

function addSubject() {
    let input = document.getElementById("subjectName");
    let subjectName = input.value.trim();

    if (subjectName === "") {
        alert("Please enter a subject name!");
        return;
    }

    let exists = subjects.some(
        subject => subject.name.toLowerCase() === subjectName.toLowerCase()
    );

    if (exists) {
        alert("This subject already exists!");
        return;
    }

    subjects.push({
        name: subjectName,
        present: 0,
        absent: 0
    });

    input.value = "";
saveData();
displaySubjects();
updateDashboard();
}

function editSubject(index) {
    let newName = prompt("Enter the new subject name:");

    if (newName === null) {
        return;
    }

    newName = newName.trim();

    if (newName === "") {
        alert("Subject name cannot be empty!");
        return;
    }

    let exists = subjects.some(
        (subject, i) =>
            i !== index &&
            subject.name.toLowerCase() === newName.toLowerCase()
    );

    if (exists) {
        alert("This subject already exists!");
        return;
    }

    subjects[index].name = newName;

    saveData();
    displaySubjects();
}

function undoAttendance(index) {

    let history = subjects[index].history;

    if (!history || history.length === 0) {
        alert("No attendance history to undo!");
        return;
    }

    let lastRecord = history.pop();

    if (lastRecord.status === "present") {
        subjects[index].present--;
    } else {
        subjects[index].absent--;
    }

    saveData();
    displaySubjects();
    updateDashboard();

    alert("Last attendance entry undone!");
}

function resetAttendance(index) {
    let confirmReset = confirm(
        "Are you sure you want to reset attendance for this subject?"
    );

    if (confirmReset) {
        subjects[index].present = 0;
        subjects[index].absent = 0;
        subjects[index].history = [];

        saveData();
        displaySubjects();
        updateDashboard();
    }
}


function deleteSubject(index) {
    let confirmDelete = confirm("Are you sure you want to delete this subject?");

    if (confirmDelete) {
        subjects.splice(index, 1);

        saveData();
        displaySubjects();
        updateDashboard();
    }
}

function markAttendance(index, status) {

    if (status === "present") {
        subjects[index].present++;
    } else {
        subjects[index].absent++;
    }

    if (!subjects[index].history) {
    subjects[index].history = [];
}

subjects[index].history.push({
    date: new Date().toLocaleDateString(),
    status: status
});
    saveData();
    displaySubjects();
    updateDashboard();
}

function displaySubjects() {

    let subjectList = document.getElementById("subjectList");
    subjectList.innerHTML = "";

    subjects.forEach(function(subject, index) {

        let total = subject.present + subject.absent;

        let percentage = total === 0
            ? 0
            : Math.round((subject.present / total) * 100);

            let classesNeeded = Math.max(
    0,
    3 * total - 4 * subject.present
);

        let div = document.createElement("div");
        div.className = "card subject-card";

        div.innerHTML = `
            <h3>${subject.name}</h3>

            <p>Present: ${subject.present}</p>
            <p>Absent: ${subject.absent}</p>

            <details class="history-details">
    <summary>View Attendance History</summary>
    <div>
        ${(subject.history || []).length === 0
            ? '<p>No history available yet.</p>'
            : (subject.history || []).map(record => `
                <p>${record.date} - ${record.status.toUpperCase()}</p>
            `).join("")
        }
    </div>
</details>



            <h3>Attendance: ${percentage}%</h3>

            <div class="progress-container">
    <div class="progress-bar" style="width: ${percentage}%"></div>
</div>

            <p style="color: ${percentage < 75 ? 'red' : 'green'}">
             ${percentage < 75 ? '⚠ Low Attendance!' : '✓ Attendance Safe'}
             </p>

             <p>
    ${total === 0
        ? 'No lectures recorded yet.'
        : classesNeeded > 0
            ? `Attend next ${classesNeeded} consecutive lectures to reach 75%.`
            : 'You have reached the 75% attendance target!'}
</p>

           <button class="present-btn" onclick="markAttendance(${index}, 'present')">
            Present
           </button>

        <button class="absent-btn" onclick="markAttendance(${index}, 'absent')">
    Absent
         </button>

<button class="delete-btn" onclick="deleteSubject(${index})">
    Delete
</button>

<button onclick="editSubject(${index})">
    Edit
</button>

<button onclick="resetAttendance(${index})">
    Reset Attendance
</button>

<button onclick="undoAttendance(${index})">
    Undo Last Attendance
</button>

        `;

        subjectList.appendChild(div);
    });
}

function updateDashboard() {

    let total = 0;
    let present = 0;

    subjects.forEach(function(subject) {
        total += subject.present + subject.absent;
        present += subject.present;
    });

    let percentage = total === 0
        ? 0
        : Math.round((present / total) * 100);

    document.getElementById("total").innerText = total;
    document.getElementById("present").innerText = present;
    document.getElementById("overall").innerText = percentage + "%";
    document.getElementById("subjectCount").innerText = subjects.length;
}
displaySubjects();
updateDashboard();


function getMonthlyReport() {
    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();

    let present = 0;
    let absent = 0;

    subjects.forEach(subject => {
        (subject.history || []).forEach(record => {

            let parts = record.date.split("/");
            let day, month, year;

            if (parts[0].length === 4) {
                [year, month, day] = parts.map(Number);
            } else {
                [day, month, year] = parts.map(Number);
            }

            if (
                month - 1 === currentMonth &&
                year === currentYear
            ) {
                if (record.status === "present") {
                    present++;
                } else {
                    absent++;
                }
            }
        });
    });

    let total = present + absent;

    let percentage = total === 0
        ? 0
        : Math.round((present / total) * 100);

    alert(
        "Monthly Attendance Report\n\n" +
        "Present: " + present +
        "\nAbsent: " + absent +
        "\nTotal Classes: " + total +
        "\nAttendance: " + percentage + "%"
    );
}


function exportAttendance() {

    let csv = "Subject,Date,Status\n";

    subjects.forEach(subject => {

        (subject.history || []).forEach(record => {

            csv += `"${subject.name}","${record.date}","${record.status}"\n`;

        });

    });

    let blob = new Blob([csv], {
        type: "text/csv"
    });

    let url = URL.createObjectURL(blob);

    let link = document.createElement("a");

    link.href = url;
    link.download = "AttendEase_Attendance.csv";

    link.click();

    URL.revokeObjectURL(url);
}

function backupData() {
    let data = JSON.stringify(subjects, null, 4);

    let blob = new Blob([data], {
        type: "application/json"
    });

    let url = URL.createObjectURL(blob);

    let link = document.createElement("a");
    link.href = url;
    link.download = "AttendEase_Backup.json";

    link.click();

    URL.revokeObjectURL(url);
}

function restoreData(event) {

    let file = event.target.files[0];

    if (!file) return;

    let reader = new FileReader();

    reader.onload = function(e) {

        try {
            let restoredSubjects = JSON.parse(e.target.result);

            if (!Array.isArray(restoredSubjects)) {
                throw new Error("Invalid backup");
            }

            let confirmRestore = confirm(
                "Restoring backup will replace your current data. Continue?"
            );

            if (!confirmRestore) return;

            subjects = restoredSubjects;

            saveData();
            displaySubjects();
            updateDashboard();

            alert("Backup restored successfully!");

        } catch (error) {
            alert("Invalid backup file!");
        }
    };

    reader.readAsText(file);
    event.target.value = "";
}

function calculateTargetAttendance() {

    let target = Number(prompt("Enter your target attendance percentage:"));

    if (!Number.isFinite(target) || target <= 0 || target > 100) {
        alert("Please enter a percentage between 1 and 100.");
        return;
    }

    let subjectName = prompt("Enter subject name:");

    if (!subjectName) return;

    let subject = subjects.find(
        s => s.name.toLowerCase() === subjectName.trim().toLowerCase()
    );

    if (!subject) {
        alert("Subject not found!");
        return;
    }

    let present = subject.present;
    let total = present + subject.absent;

    if (total === 0) {
    alert("Attend your first lecture to establish your target attendance.");
    return;
}

if (target === 100) {
    if (subject.absent > 0) {
        alert("100% attendance cannot be reached once an absence has been recorded.");
    } else {
        alert("Attend all upcoming lectures to maintain 100% attendance.");
    }
    return;
}

    if (present / Math.max(total, 1) >= target / 100) {
        alert("You have already reached your target!");
        return;
    }

    let needed = Math.ceil(
        (target * total - 100 * present) / (100 - target)
    );

    alert(
        "You need to attend " + needed +
        " consecutive lectures to reach " + target + "% attendance."
    );
}