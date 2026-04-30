# Smart Campus Intelligent System

## 📌 Overview
The Smart Campus Intelligent System is a full-stack web application designed to improve campus management by shifting attendance tracking from a reactive approach to a proactive one. It provides real-time monitoring, automated alerts, and role-based dashboards for all stakeholders.

## 🚀 Key Features
- 📊 Real-time attendance tracking  
- 🚨 Automated alert system (Safe / Warning / Critical levels)  
- 👥 Role-based dashboards (Admin, Faculty, Student, Counsellor)  
- 📅 Conflict-free timetable generation  
- 🍽️ Mess menu management  
- 📧 Automatic email notifications  

## 🧠 How It Works
1. Faculty records attendance  
2. System updates attendance percentage in real-time  
3. Alert engine evaluates thresholds:  
   - ≥ 90% → Safe  
   - 85–89% → Warning  
   - < 85% → Critical  
4. Notifications are automatically sent to students and counsellors  
5. Dashboards update instantly for all users  

## 🏗️ System Architecture
- **Frontend:** React.js  
- **Backend:** Supabase (Auth, APIs, Real-time)  
- **Database:** PostgreSQL  

The system follows a 3-layer architecture:
- Presentation Layer (React UI)  
- Service Layer (Supabase APIs & logic)  
- Data Layer (PostgreSQL database)  

## 🛠 Tech Stack
- React.js  
- Supabase  
- PostgreSQL  
- JavaScript (ES6+)  

## ⚙️ How to Run
```bash
git clone https://github.com/asmithareddy3/Smart-campus-intelligent-system
cd Smart-campus-intelligent-system
npm install
npm start
