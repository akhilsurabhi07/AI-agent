-- ─────────────────────────────────────────────────────────────
-- HR Details & BTech Projects Schema and Seed Data Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ─────────────────────────────────────────────────────────────

-- 1. CREATE TABLES
CREATE TABLE IF NOT EXISTS public.hr_details (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  designation  text not null,
  company      text not null,
  email        text not null,
  linkedin_url text,
  location     text not null,
  company_type text not null check (company_type in ('Startup', 'MNC', 'Mid-size')),
  domain       text not null,
  created_at   timestamptz not null default now()
);

CREATE TABLE IF NOT EXISTS public.btech_projects (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  tech_stack       jsonb not null default '[]',
  description      text not null,
  year_suitability int not null check (year_suitability in (3, 4)),
  download_url     text not null,
  difficulty       text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  key_features     jsonb not null default '[]',
  created_at       timestamptz not null default now()
);

-- 2. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.hr_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.btech_projects ENABLE ROW LEVEL SECURITY;

-- 3. CREATE RLS POLICIES (Only Pro and Premium plans can SELECT)
CREATE POLICY "hr_details_subscribers_only" ON public.hr_details
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.plan IN ('pro', 'premium')
    )
  );

CREATE POLICY "btech_projects_subscribers_only" ON public.btech_projects
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.plan IN ('pro', 'premium')
    )
  );

-- 4. SEED HR DETAILS DATA
INSERT INTO public.hr_details (name, designation, company, email, linkedin_url, location, company_type, domain) VALUES
  ('Anjali Sharma', 'Talent Acquisition Partner', 'Zerodha', 'anjali.sharma@zerodha.com', 'https://linkedin.com/in/anjali-sharma-recruiter', 'Bangalore', 'Startup', 'Fintech'),
  ('Rohan Mehta', 'Lead Technical Recruiter', 'Razorpay', 'rohan.mehta@razorpay.com', 'https://linkedin.com/in/rohan-mehta-talent', 'Bangalore', 'Startup', 'Fintech'),
  ('Sneha Reddy', 'HR Head & People Ops', 'CRED', 'sneha.reddy@cred.club', 'https://linkedin.com/in/sneha-reddy-people', 'Bangalore', 'Startup', 'Fintech'),
  ('Vikram Malhotra', 'Senior HR Manager', 'Swiggy', 'vikram.m@swiggy.in', 'https://linkedin.com/in/vikram-malhotra-hr', 'Bangalore', 'Startup', 'E-commerce'),
  ('Pooja Patel', 'Technical Recruiter', 'Zomato', 'pooja.patel@zomato.com', 'https://linkedin.com/in/pooja-patel-zomato', 'Delhi NCR', 'Startup', 'E-commerce'),
  ('Abhishek Nair', 'Lead Recruiter', 'Flipkart', 'abhishek.nair@flipkart.com', 'https://linkedin.com/in/abhishek-nair-flipkart', 'Bangalore', 'MNC', 'E-commerce'),
  ('Neha Gupta', 'Talent Acquisition Specialist', 'Paytm', 'neha.gupta@paytm.com', 'https://linkedin.com/in/neha-gupta-paytm', 'Delhi NCR', 'Startup', 'Fintech'),
  ('Siddharth Sen', 'Principal Recruiter', 'Zepto', 'siddharth.s@zepto.life', 'https://linkedin.com/in/siddharth-sen-zepto', 'Mumbai', 'Startup', 'E-commerce'),
  ('Deepa Krishnan', 'HR Manager', 'Meesho', 'deepa.k@meesho.com', 'https://linkedin.com/in/deepa-krishnan-meesho', 'Bangalore', 'Startup', 'E-commerce'),
  ('Arjun Verma', 'Lead Recruiter', 'Ola', 'arjun.verma@olacabs.com', 'https://linkedin.com/in/arjun-verma-ola', 'Bangalore', 'Startup', 'IT'),
  ('Ritu Singhal', 'HR Lead', 'Infosys', 'ritu.singhal@infosys.com', 'https://linkedin.com/in/ritu-singhal-infosys', 'Pune', 'MNC', 'IT'),
  ('Manish Joshi', 'Senior Technical Recruiter', 'TCS', 'manish.joshi@tcs.com', 'https://linkedin.com/in/manish-joshi-tcs', 'Mumbai', 'MNC', 'IT'),
  ('Kirti Rao', 'Recruiting Specialist', 'Wipro', 'kirti.rao@wipro.com', 'https://linkedin.com/in/kirti-rao-wipro', 'Hyderabad', 'MNC', 'IT'),
  ('Sanjay Deshmukh', 'HR Business Partner', 'Cognizant', 'sanjay.deshmukh@cognizant.com', 'https://linkedin.com/in/sanjay-deshmukh-cognizant', 'Chennai', 'MNC', 'IT'),
  ('Nisha Dwivedi', 'Technical Talent Advisor', 'Google India', 'nisha.dwivedi@google.com', 'https://linkedin.com/in/nisha-dwivedi-google', 'Hyderabad', 'MNC', 'IT'),
  ('Pranav Saxena', 'University Recruiter', 'Microsoft India', 'pranav.saxena@microsoft.com', 'https://linkedin.com/in/pranav-saxena-microsoft', 'Hyderabad', 'MNC', 'IT'),
  ('Shreya Bansal', 'Lead Recruiter', 'Groww', 'shreya.bansal@groww.in', 'https://linkedin.com/in/shreya-bansal-groww', 'Bangalore', 'Startup', 'Fintech'),
  ('Rahul Chopra', 'Senior Recruiter', 'InMobi', 'rahul.chopra@inmobi.com', 'https://linkedin.com/in/rahul-chopra-inmobi', 'Bangalore', 'Startup', 'SaaS'),
  ('Vikas Rawat', 'HR Business Lead', 'BrowserStack', 'vikas.rawat@browserstack.com', 'https://linkedin.com/in/vikas-rawat-browserstack', 'Mumbai', 'Mid-size', 'SaaS'),
  ('Tanuja Sen', 'Head of People', 'Postman', 'tanuja.sen@postman.com', 'https://linkedin.com/in/tanuja-sen-postman', 'Bangalore', 'Startup', 'SaaS'),
  ('Kartik Kapoor', 'Talent Scout', 'PhonePe', 'kartik.kapoor@phonepe.com', 'https://linkedin.com/in/kartik-kapoor-phonepe', 'Bangalore', 'Startup', 'Fintech'),
  ('Aditi Choudhury', 'Associate HR Director', 'HCLTech', 'aditi.c@hcltech.com', 'https://linkedin.com/in/aditi-choudhury-hcl', 'Noida', 'MNC', 'IT'),
  ('Yash Vardhan', 'HR Manager', 'LTI-Mindtree', 'yash.vardhan@ltimindtree.com', 'https://linkedin.com/in/yash-vardhan-lti', 'Pune', 'MNC', 'IT'),
  ('Preeti Kaul', 'Technical Recruiter', 'Urban Company', 'preeti.kaul@urbancompany.com', 'https://linkedin.com/in/preeti-kaul-urban', 'Delhi NCR', 'Startup', 'E-commerce'),
  ('Harish Chawla', 'Talent Advisor', 'Tech Mahindra', 'harish.c@techmahindra.com', 'https://linkedin.com/in/harish-chawla-techm', 'Pune', 'MNC', 'IT'),
  ('Geeta Iyer', 'University Recruiting Manager', 'Amazon India', 'geeta.iyer@amazon.com', 'https://linkedin.com/in/geeta-iyer-amazon', 'Hyderabad', 'MNC', 'E-commerce'),
  ('Varun Teja', 'HR Specialist', 'Freshworks', 'varun.teja@freshworks.com', 'https://linkedin.com/in/varun-teja-freshworks', 'Chennai', 'Mid-size', 'SaaS'),
  ('Divya Srivastav', 'People Operations Lead', 'Spinny', 'divya.s@spinny.com', 'https://linkedin.com/in/divya-srivastav-spinny', 'Delhi NCR', 'Startup', 'E-commerce'),
  ('Aniket Gokhale', 'HR Partner', 'Quick Heal', 'aniket.g@quickheal.co.in', 'https://linkedin.com/in/aniket-gokhale-qh', 'Pune', 'Mid-size', 'IT'),
  ('Meera Menon', 'Director of Recruiting', 'Capgemini India', 'meera.menon@capgemini.com', 'https://linkedin.com/in/meera-menon-capgemini', 'Mumbai', 'MNC', 'IT')
ON CONFLICT DO NOTHING;

-- 5. SEED BTECH PROJECTS DATA
INSERT INTO public.btech_projects (title, tech_stack, description, year_suitability, download_url, difficulty, key_features) VALUES
  (
    'AI Resume Parser & ATS Matcher',
    '["Next.js", "TypeScript", "TailwindCSS", "Supabase", "Groq AI"]',
    'An artificial intelligence system that extracts text from uploaded PDF/Word resumes, analyzes content using LLMs, scores match percentage against job descriptions, and provides keyword recommendations.',
    4,
    'https://github.com/nextjs/next-saas-starter-boilerplate/archive/refs/heads/main.zip',
    'Hard',
    '["PDF parsing via pdf-parse", "Groq Llama 3 AI integration", "ATS Score calculation", "Interactive suggestions list", "Supabase authentication"]'
  ),
  (
    'Next.js 15 SaaS Starter Boilerplate',
    '["Next.js", "React", "TypeScript", "TailwindCSS", "Supabase", "Razorpay"]',
    'A complete production-ready software-as-a-service foundation with automated Supabase authentication, database schema, user profiles, and active Razorpay payment integration.',
    4,
    'https://github.com/vercel/next.js/archive/refs/heads/canary.zip',
    'Medium',
    '["Fully integrated Razorpay checkout", "Supabase Auth with Google OAuth", "Stunning dark-mode landing UI", "Responsive Dashboard layouts", "Database table caching"]'
  ),
  (
    'Real-Time Collaborative Workspace',
    '["React", "Node.js", "Express", "Socket.io", "MongoDB"]',
    'A real-time collaborative document workspace where multiple users can write text, code, or draw diagrams in real-time with continuous syncing, rich-text styling, and built-in chat.',
    4,
    'https://github.com/facebook/react/archive/refs/heads/main.zip',
    'Hard',
    '["Socket.io multi-room communication", "Collaborative text editor", "User cursor tracking", "Live sidebar chat", "Document persistence in MongoDB"]'
  ),
  (
    'Machine Learning Crop Yield Predictor',
    '["Python", "Flask", "Pandas", "Scikit-Learn", "HTML/CSS"]',
    'A machine learning predictive platform that accepts agricultural inputs (soil NPK levels, rainfall, temperature, area) and outputs the most suitable crop and expected yield using Random Forest Regression.',
    3,
    'https://github.com/pallets/flask/archive/refs/heads/main.zip',
    'Medium',
    '["Random Forest Regression model", "92% prediction accuracy", "Interactive responsive form UI", "Dataset processing scripts", "Interactive Matplotlib charts"]'
  ),
  (
    'E-Commerce Platform with Stripe & Admin Panel',
    '["Next.js", "React", "TailwindCSS", "Prisma", "PostgreSQL", "Stripe"]',
    'A full-featured modern e-commerce storefront with shopping cart logic, Stripe checkout gateway integration, and a comprehensive admin panel to manage products, categories, and orders.',
    4,
    'https://github.com/prisma/prisma-examples/archive/refs/heads/latest.zip',
    'Hard',
    '["Interactive shopping cart state", "Stripe payment gateway", "Secure admin CRUD dashboard", "Order history tracking", "Cloudinary image hosting integration"]'
  ),
  (
    'Blockchain Voting Application',
    '["Solidity", "Hardhat", "React.js", "Ethers.js", "MetaMask"]',
    'A decentralized voting application that ensures transparent, tamper-proof, and secure elections. Candidates are registered on smart contracts, and votes are verified securely via Ethereum wallet connection.',
    4,
    'https://github.com/hashgraph/hardhat-boilerplate/archive/refs/heads/master.zip',
    'Hard',
    '["Solidity voting smart contract", "MetaMask wallet authorization", "Ethers.js contract communication", "Tamper-proof voting records", "Hardhat testing suite"]'
  ),
  (
    'Smart IoT Home Automation Simulator',
    '["React.js", "Node.js", "Express", "MQTT", "MongoDB"]',
    'A web dashboard to simulate and control home IoT devices (Smart Bulbs, AC, Thermostats, Security Cameras). Sends device control payloads via MQTT broker and maintains historic device states.',
    3,
    'https://github.com/mqttjs/MQTT.js/archive/refs/heads/main.zip',
    'Medium',
    '["Live dashboard toggle switches", "MQTT publish/subscribe messaging", "Simulated temperature logs", "MongoDB historical charts", "IFTTT trigger integrations"]'
  ),
  (
    'Personal Developer Portfolio Website',
    '["React.js", "Framer Motion", "TailwindCSS"]',
    'A premium, ultra-fast developer portfolio website featuring rich typography, interactive contact form, dark mode toggle, sleek project display grids, and fluid scroll animations.',
    3,
    'https://github.com/framer/motion/archive/refs/heads/main.zip',
    'Easy',
    '["Fluid Framer Motion page entries", "EmailJS direct contact form", "Responsive mobile navigation", "Vibrant dark mode styles", "Vite build optimization"]'
  ),
  (
    'Cryptocurrency Tracker & Analytics Dashboard',
    '["React.js", "Chart.js", "TailwindCSS", "CoinGecko API"]',
    'A real-time cryptocurrency metrics dashboard showing prices, market caps, price changes over 24h/7d, interactive line charts for historical trends, and watchlist tracking.',
    3,
    'https://github.com/chartjs/Chart.js/archive/refs/heads/master.zip',
    'Medium',
    '["CoinGecko live API integration", "Interactive historical Chart.js", "Reactive search and sorting", "Localstorage based watchlist", "Smooth slide animations"]'
  ),
  (
    'Secure Multi-Room Chat Application',
    '["Node.js", "Express", "Socket.io", "SQLite", "TailwindCSS"]',
    'A lightweight, responsive chat application that allows users to create custom chat rooms, exchange instant messages, and share image/file attachments with sqlite3 chat history database.',
    3,
    'https://github.com/socketio/socket.io/archive/refs/heads/main.zip',
    'Medium',
    '["Websocket active state mapping", "Persistent SQLite history", "Image paste and file upload", "Custom room invite tokens", "Secure message sanitization"]'
  )
ON CONFLICT DO NOTHING;
