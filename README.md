# JDLM Studios - Attendance Management System

React Native applicatie voor aanwezigheidsregistratie via QR-code scanning en locatieverificatie.

## Team

Groepsopdracht Programming 6 door **JDLM Studios**: Daan Houbrechts, Leon Smits, Jarn Tekin en Maxim Claeys.

## Features

- QR-Code scanning met GPS locatieverificatie
- Docent dashboard met statistieken en student management
- Student view met aanwezigheidshistoriek
- Role-based authenticatie (student/docent)
- Cross-platform (iOS, Android, Web)

## Tech Stack

React Native, Expo, TypeScript, Supabase (PostgreSQL, Auth, RLS), TanStack Query, Expo Camera, Expo Location

## Setup

```bash
# Installatie
git clone https://github.com/pgm-2526-programming-6/opdracht-1-hardware-jdlm-studios.git
cd opdracht-1-hardware-jdlm-studios
npm install

# .env.local
EXPO_PUBLIC_API_URL=jouw-supabase-url
EXPO_PUBLIC_API_KEY=jouw-supabase-key

# Database: voer scripts/sql/attendance_schema.sql uit in Supabase
# QR-codes: npm run generate-qr

# Run
npm start
```

## Database

Tabellen: `profiles`, `classrooms`, `classgroups`, `lessons`, `attendances`

RLS: studenten zien alleen eigen data, docenten hebben volledige toegang.

## Scripts

- `npm start` - Development server
- `npm run generate-qr` - Genereer QR-codes
- `npm run supabase` - Fetch Supabase types

---

**JDLM Studios - Programming 6, Artevelde Hogeschool Gent**
