# College Fee and Exam Permission Management System

**Course:** II Year B. Tech – I Semester (CSE & CSE(AI&ML)) — Software Engineering Activity Based Learning Project  
**Institution:** Vasireddy Venkatadri International Technological University (VVITU), Nambur, Guntur – 522 508  
**Academic Year:** 2026–27  
**Supervisor:** Prof. T. Kameswarao  

## Team Members
| Regd. No | Name |
| :--- | :--- |
| `2025DAMBT10010` | Y. Abhilash |
| `2025DAMBT10011` | R. Abhinav |
| `2025DAMBT10012` | A. Kamal Teja |
| `2025DAMBT10016` | A. Srinadh |
| `2025DAMBT10038` | A. Akash Vardhan |
| `2026DAIBT2L005` | B. Manikanta Rakesh |

---

## Project Overview
The **College Fee and Exam Permission Management System** is a centralized, role-based web platform designed to digitize college fee records, track payments and pending dues accurately, and manage the examination permission workflow. Only **verified** payments count toward a student's pending balance, transaction references must be unique, and rejections of exam permission applications require mandatory remarks.

## Repository Structure
```text
College-Fee-and-Exam-Permission-System/
├── Documentation/
│   └── ABHINAVSEpro-1.pdf
├── Source code/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── Presentations/
│   └── College_Fee_and_Exam_Permission_System_Presentation.pptx
└── README.md
```

## Key Features Implemented in Prototype
- **Role-Based Access Views:** Switch between **Student**, **Accounts Department**, **Examination Cell**, and **Administrator** portals.
- **Verified Fee Balance Calculation:** Computes `Pending Fee = Total Applicable Fee − Total Verified Payments` (unverified submissions show as *Awaiting Verification* and do not reduce the pending balance).
- **Unique Payment Reference Validation:** Rejects duplicate transaction references (`BR-02`) and amounts exceeding the pending balance (`BR-03`).
- **Exam Permission Workflow:** Students apply for exams; staff move applications through `Pending` → `Under Verification` → `Approved` / `Rejected` with mandatory remarks on rejection (`BR-06`).
- **Reports & Audit Log:** View eligible / not-eligible student lists, export CSV reports, and track every verification and decision in a timestamped audit log.

## How to Run
1. Open the `Source code/` folder.
2. Double-click `index.html` to launch the application in any modern web browser (Chrome, Edge, Firefox).
3. No external server or database setup is required for the interactive prototype—all data persists in browser `localStorage` with a one-click **Reset Demo Data** option.


