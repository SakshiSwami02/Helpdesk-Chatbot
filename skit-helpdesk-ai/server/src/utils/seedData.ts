import mongoose from 'mongoose';
import dotenv from 'dotenv';
import FAQ from '../models/FAQ.js';
import User from '../models/User.js';
import logger from './logger.js';

dotenv.config();

// Sample FAQ data
const faqData = [
  {
    question: 'What is the admission process at SKIT College?',
    answer: `The admission process at Sri Krishna Institute of Technology involves:

**Through KCET (Karnataka Common Entrance Test):**
1. Appear for KCET examination
2. Participate in KCET counseling
3. Select SKIT College and your preferred branch
4. Document verification and fee payment

**Through Management Quota:**
1. Direct application to the college
2. Eligibility: 45% in PCM (40% for SC/ST)
3. Interview and document verification
4. Fee payment to confirm admission

**Required Documents:**
- 10th and 12th mark sheets
- Transfer certificate
- KCET/ COMED-K rank card (if applicable)
- Caste certificate (if applicable)
- Passport size photographs
- Aadhar card

**Important Dates:**
- KCET applications: January-February
- KCET exam: April-May
- Counseling: June-July
- Classes begin: August

For detailed information, contact our admission office at admissions@skit.edu.in or call 080-2843-XXXX.`,
    category: 'admissions',
    tags: ['admission', 'kcet', 'management', 'process', 'eligibility'],
    confidence: 0.95,
  },
  {
    question: 'What is the fee structure for B.E. courses?',
    answer: `**B.E. Tuition Fee Structure (per year):**

| Category | Tuition Fee |
|----------|-------------|
| CET (Government Quota) | ₹45,000 - ₹55,000 |
| COMED-K | ₹1,85,000 - ₹2,10,000 |
| Management Quota | ₹1,50,000 - ₹2,50,000 |

**Additional Fees:**
- **Examination Fee**: ₹2,500 per semester
- **Library Fee**: ₹1,500 per year
- **Laboratory Fee**: ₹3,000 - ₹5,000 per year (varies by branch)
- **Development Fee**: ₹10,000 per year
- **Caution Deposit**: ₹10,000 (refundable)

**MCA & MBA Programs:**
- MCA: ₹80,000 per year
- MBA: ₹90,000 per year

**Payment Methods:**
- Online payment through college portal
- Bank transfer
- DD in favor of "Sri Krishna Institute of Technology"
- Cash payment at college accounts office

**Scholarships Available:**
- Government scholarships for SC/ST/OBC
- Minority scholarships
- Merit-based scholarships
- Fee concessions for economically weaker sections

For exact fee details for the current academic year, please contact the accounts office.`,
    category: 'fees',
    tags: ['fees', 'tuition', 'payment', 'scholarship', 'structure'],
    confidence: 0.92,
  },
  {
    question: 'What are the hostel facilities available?',
    answer: `**SKIT College Hostel Facilities:**

**Accommodation:**
- Separate hostels for boys and girls
- Spacious rooms (2/3/4 sharing options)
- Attached bathrooms in all rooms
- 24/7 hot water supply
- Wi-Fi connectivity in all rooms
- Furnished with cot, study table, chair, and wardrobe

**Dining (Mess):**
- Hygienic vegetarian and non-vegetarian food
- South Indian and North Indian cuisine
- Special Sunday meals
- Filtered drinking water
- Mess committee for student feedback
- Monthly mess fee: ₹4,500 - ₹5,500

**Security & Safety:**
- 24/7 security guards
- CCTV surveillance
- Biometric entry/exit
- Wardens for boys and girls hostels
- Medical room with first aid
- Tie-up with nearby hospitals

**Recreation:**
- Common room with TV
- Indoor games (carrom, chess, table tennis)
- Gymnasium
- Reading room
- Visitor's lounge

**Other Facilities:**
- Laundry service (paid)
- STD/ISD calling facility
- Solar water heating
- Power backup
- Parking space

**Hostel Fee:** ₹75,000 - ₹95,000 per year (including mess)

Admission to hostel is based on availability. Priority given to students from outside Bangalore.`,
    category: 'hostel',
    tags: ['hostel', 'accommodation', 'mess', 'facilities', 'stay'],
    confidence: 0.94,
  },
  {
    question: 'How are the placement opportunities at SKIT?',
    answer: `**Training and Placement at SKIT:**

**Placement Record:**
- Average package: ₹4-6 LPA
- Highest package: ₹15+ LPA (Amazon, Microsoft)
- Placement percentage: 85-90%
- Companies visit: 80+ per year

**Top Recruiters:**
- **IT Companies**: Infosys, Wipro, TCS, Cognizant, IBM, Capgemini, Accenture
- **Product Companies**: Amazon, Microsoft, Google (off-campus)
- **Core Companies**: L&T, Bosch, ABB, Siemens
- **Startups**: Multiple startups visit for placements

**Pre-Placement Training:**
- Aptitude training from 1st year
- Technical skill development
- Soft skills and communication training
- Mock interviews and group discussions
- Resume building workshops
- Industry expert sessions

**Internship Opportunities:**
- Summer internships after 2nd and 3rd year
- Industry tie-ups for project work
- Research internships with faculty
- Startup internship programs

**Placement Process:**
1. Company PPT (Pre-Placement Talk)
2. Aptitude test
3. Technical interview
4. HR interview
5. Final selection

**Placement Cell Contact:**
- Email: placement@skit.edu.in
- Phone: 080-2843-XXXX ext. 205

**Alumni Network:**
- Strong alumni network in top companies
- Alumni mentoring program
- Referral opportunities`,
    category: 'placements',
    tags: ['placement', 'job', 'company', 'recruitment', 'career'],
    confidence: 0.93,
  },
  {
    question: 'What scholarships are available for students?',
    answer: `**Scholarship Programs at SKIT:**

**Government Scholarships:**
1. **SC/ST Scholarships**: Full fee reimbursement for eligible students
2. **OBC Scholarships**: Partial fee reimbursement
3. **Minority Scholarships**: For Muslim, Christian, Jain, Sikh students
4. **Karnataka Government Scholarships**: Various state-level schemes

**Merit-Based Scholarships:**
1. **Topper Scholarship**: 100% tuition fee waiver for university toppers
2. **Academic Excellence**: 25-50% fee waiver for students with 9+ CGPA
3. **Entrance Rank**: Special scholarships for top KCET/COMED-K rankers
4. **Sports Scholarship**: For national/state level sports achievers

**Special Scholarships:**
1. **Pragati Scholarship**: For girls (AICTE scheme)
2. **Saksham Scholarship**: For differently-abled students
3. **Defense Personnel**: Fee concession for children of defense personnel
4. **Single Girl Child**: Special benefits for single girl children

**External Scholarships:**
- Infosys Foundation scholarships
- L&T Build India Scholarship
- Corporate-sponsored scholarships
- Alumni-funded scholarships

**Application Process:**
1. Apply through college scholarship cell
2. Submit required documents
3. Verification by college authorities
4. Forward to respective scholarship authorities
5. Disbursement to student account

**Important Notes:**
- Apply early in the academic year
- Maintain minimum 75% attendance
- No backlogs in previous semesters
- Good conduct and discipline record

**Scholarship Cell Contact:**
- Email: scholarships@skit.edu.in
- Visit: Admin Block, Room 105`,
    category: 'scholarships',
    tags: ['scholarship', 'financial aid', 'fee waiver', 'merit', 'scst'],
    confidence: 0.91,
  },
  {
    question: 'What are the exam schedules and patterns?',
    answer: `**Examination System at SKIT:**

**Internal Assessments (IA):**
- **IA-1**: 20 marks (Week 6-8 of semester)
- **IA-2**: 20 marks (Week 12-14 of semester)
- **IA-3**: 20 marks (Week 16-18 of semester)
- **Assignments**: 10 marks
- **Internal Labs**: 25 marks per subject

**Semester End Exams (SEE):**
- Conducted by VTU (Visvesvaraya Technological University)
- Theory papers: 60 marks each
- Practical exams: 50 marks each
- Duration: 3 hours for theory

**Exam Schedule:**
- **Odd Semesters (1,3,5,7)**: December-January
- **Even Semesters (2,4,6,8)**: May-June
- **Supplementary Exams**: July/August and December/January

**Passing Criteria:**
- Minimum 40% in SEE (24/60)
- Minimum 50% aggregate (IA + SEE)
- All internals must be cleared
- No minimum for internals only

**Grading System:**
- S (90-100): 10 points
- A (80-89): 9 points
- B (70-79): 8 points
- C (60-69): 7 points
- D (50-59): 6 points
- E (40-49): 5 points
- F (Below 40): 0 points (Fail)

**Important Dates:**
- Exam fee payment: 1 month before exams
- Hall ticket download: 1 week before
- Results: 4-6 weeks after exams
- Revaluation: Within 2 weeks of results

**Exam Rules:**
- College ID and Hall Ticket mandatory
- No electronic devices
- No malpractice - strict action taken
- Dress code applicable

**Results:**
- Published on VTU website
- Also available on college notice board
- SMS notification to registered numbers`,
    category: 'exams',
    tags: ['exam', 'schedule', 'ia', 'see', 'vtu', 'results'],
    confidence: 0.94,
  },
  {
    question: 'What departments and courses are offered?',
    answer: `**Engineering Departments at SKIT:**

**B.E. Programs (4 years):**

1. **Computer Science & Engineering (CSE)**
   - Intake: 120 students
   - Specializations: AI, Data Science, Cyber Security
   - NBA Accredited

2. **Information Science & Engineering (ISE)**
   - Intake: 60 students
   - Focus: Software Engineering, Web Technologies
   - NBA Accredited

3. **Electronics & Communication (ECE)**
   - Intake: 60 students
   - Labs: VLSI, Communication, Embedded Systems
   - NBA Accredited

4. **Electrical & Electronics (EEE)**
   - Intake: 60 students
   - Labs: Power Systems, Machines, Control Systems
   - NBA Accredited

5. **Mechanical Engineering (ME)**
   - Intake: 60 students
   - Labs: CAD/CAM, Thermal, Manufacturing
   - NBA Accredited

6. **Civil Engineering (CE)**
   - Intake: 60 students
   - Labs: Structural, Geotechnical, Surveying

7. **AI & Machine Learning (AIML)**
   - Intake: 60 students
   - New-age program with industry collaboration

**Post-Graduate Programs:**

1. **Master of Computer Applications (MCA)**
   - Duration: 2 years
   - Intake: 60 students
   - Eligibility: Any degree with Mathematics

2. **Master of Business Administration (MBA)**
   - Duration: 2 years
   - Intake: 60 students
   - Specializations: Finance, Marketing, HR

**Research Programs:**
- Ph.D. in select engineering departments
- VTU recognized research center

**Department Contacts:**
- CSE: hod.cse@skit.edu.in
- ISE: hod.ise@skit.edu.in
- ECE: hod.ece@skit.edu.in
- EEE: hod.eee@skit.edu.in
- ME: hod.me@skit.edu.in
- CE: hod.ce@skit.edu.in
- AIML: hod.aiml@skit.edu.in`,
    category: 'departments',
    tags: ['department', 'branches', 'courses', 'b.e.', 'mca', 'mba'],
    confidence: 0.95,
  },
  {
    question: 'How can I contact the college administration?',
    answer: `**Contact Information - Sri Krishna Institute of Technology**

**Main Address:**
Sri Krishna Institute of Technology
Bangalore-Mysore Road,
Near BSNL Exchange,
Bangalore - 560060,
Karnataka, India

**Phone Numbers:**
- **General Enquiry**: 080-2843-XXXX, 080-2843-YYYY
- **Admission Office**: 080-2843-XXXX ext. 101
- **Principal Office**: 080-2843-XXXX ext. 102
- **Exam Section**: 080-2843-XXXX ext. 103
- **Training & Placement**: 080-2843-XXXX ext. 205
- **Hostel Office**: 080-2843-XXXX ext. 301

**Email IDs:**
- **General**: info@skit.edu.in
- **Admissions**: admissions@skit.edu.in
- **Principal**: principal@skit.edu.in
- **Placement**: placement@skit.edu.in
- **Examination**: exam@skit.edu.in
- **Hostel**: hostel@skit.edu.in
- **Transport**: transport@skit.edu.in

**Website:** www.skit.edu.in

**Office Hours:**
- **Monday to Friday**: 9:00 AM - 5:00 PM
- **Saturday**: 9:00 AM - 1:00 PM
- **Sunday**: Closed

**Social Media:**
- Facebook: facebook.com/skitofficial
- Instagram: @skit_official
- LinkedIn: linkedin.com/school/skit
- Twitter: @skit_official

**Location:**
- 15 km from Bangalore City Railway Station
- 12 km from Bangalore Bus Stand
- 25 km from Kempegowda International Airport

**Nearest Landmarks:**
- 2 km from Metro Station
- 1 km from Railway Station (Bidadi)

**For Campus Visit:**
Please call ahead and schedule an appointment for a campus tour.`,
    category: 'contact',
    tags: ['contact', 'phone', 'email', 'address', 'location'],
    confidence: 0.96,
  },
  {
    question: 'What campus facilities are available?',
    answer: `**Campus Facilities at SKIT:**

**Academic Facilities:**
- **Central Library**: 50,000+ books, digital library, e-journals
- **Digital Library**: Access to IEEE, Springer, and other databases
- **Seminar Halls**: 5 air-conditioned halls with AV equipment
- **Conference Rooms**: For meetings and presentations
- **Language Lab**: For communication skills training

**Laboratories:**
- Well-equipped labs for all departments
- Computer labs with latest hardware and software
- Internet connectivity: 100 Mbps leased line
- Wi-Fi across campus

**Sports Facilities:**
- **Indoor**: Badminton, Table Tennis, Carrom, Chess
- **Outdoor**: Cricket ground, Basketball court, Volleyball court
- **Gymnasium**: Modern fitness equipment
- **Yoga/Meditation Hall**

**Student Amenities:**
- **Canteen**: Hygienic vegetarian and non-vegetarian food
- **Food Court**: Multiple food outlets
- **Medical Room**: First aid and basic medical facilities
- **Bank/ATM**: On-campus ATM facility
- **Stationery Shop**: Books and supplies
- **Xerox Center**: Photocopy and printing

**Transport:**
- College buses from various parts of Bangalore
- 15+ bus routes covering major areas
- GPS tracking for buses
- Transport fee: ₹25,000 - ₹45,000 per year

**Hostel Facilities:**
- Separate hostels for boys and girls
- In-house mess facility
- 24/7 security and medical assistance

**Other Facilities:**
- Generator backup for entire campus
- RO drinking water
- Rainwater harvesting
- Solar power installation
- Parking for 500+ vehicles
- Botanical garden

**Accessibility:**
- Wheelchair accessible ramps
- Elevators in main buildings
- Special facilities for differently-abled students`,
    category: 'facilities',
    tags: ['facilities', 'library', 'sports', 'canteen', 'transport'],
    confidence: 0.93,
  },
  {
    question: 'Tell me about the faculty at SKIT',
    answer: `**Faculty at Sri Krishna Institute of Technology:**

**Faculty Strength:**
- Total faculty: 150+
- Ph.D. holders: 30+
- M.Tech/M.E. qualified: 100+
- Industry experience: 20+
- Average teaching experience: 8 years

**HODs (Heads of Departments):**

- **CSE**: Dr. [Name], Ph.D. in Computer Science
- **ISE**: Dr. [Name], Ph.D. in Information Technology
- **ECE**: Dr. [Name], Ph.D. in Electronics
- **EEE**: Dr. [Name], Ph.D. in Electrical Engineering
- **ME**: Dr. [Name], Ph.D. in Mechanical Engineering
- **CE**: Dr. [Name], Ph.D. in Civil Engineering
- **AIML**: Dr. [Name], Ph.D. in Artificial Intelligence
- **MBA**: Dr. [Name], Ph.D. in Management
- **MCA**: Dr. [Name], Ph.D. in Computer Applications

**Faculty Achievements:**
- 100+ research papers published in international journals
- 10+ patents filed
- 20+ funded research projects
- Regular faculty development programs
- Industry certifications (AWS, Cisco, Microsoft, etc.)

**Teaching Methodology:**
- Interactive classroom sessions
- Industry expert guest lectures
- Project-based learning
- Industry internships guidance
- Research mentorship

**Faculty Development:**
- Regular FDPs and workshops
- Industry training programs
- Conference participation support
- Higher studies encouragement
- Research funding support

**Student-Faculty Ratio:**
- 1:15 (maintained as per AICTE norms)
- Personal attention to each student
- Mentorship program for all students

**Visiting Faculty:**
- Industry experts from leading companies
- Adjunct professors from IITs and IISc
- International faculty for special courses

**Recognition:**
- Best Teacher Awards (VTU level)
- Research excellence awards
- Innovation and patent awards

For specific faculty information, visit the respective department pages on our website.`,
    category: 'faculty',
    tags: ['faculty', 'professors', 'teachers', 'hod', 'research'],
    confidence: 0.90,
  },
];

// Admin user for seeding
const adminUser = {
  email: 'admin@skit.edu.in',
  password: 'Admin@123',
  name: 'SKIT Administrator',
  role: 'superadmin',
};

async function seedDatabase() {
  try {
    // Connect to database
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skit_helpdesk';
    await mongoose.connect(mongoURI);
    logger.info('Connected to MongoDB for seeding');

    // Clear existing FAQs
    await FAQ.deleteMany({});
    logger.info('Cleared existing FAQs');

    // Create admin user if doesn't exist
    const existingAdmin = await User.findOne({ email: adminUser.email });
    if (!existingAdmin) {
      await User.create(adminUser);
      logger.info('Created admin user: admin@skit.edu.in / Admin@123');
    } else {
      logger.info('Admin user already exists');
    }

    // Insert FAQs
    const createdFAQs = await FAQ.insertMany(
      faqData.map((faq) => ({
        ...faq,
        usage: 0,
        isActive: true,
        createdBy: existingAdmin?._id?.toString() || 'system',
      }))
    );

    logger.info(`✅ Seeded ${createdFAQs.length} FAQs`);
    logger.info('✅ Database seeding completed successfully!');

    // Log sample data
    logger.info('\n📚 Sample FAQs created:');
    createdFAQs.forEach((faq, index) => {
      logger.info(`  ${index + 1}. ${faq.question.substring(0, 60)}...`);
    });

    logger.info('\n👤 Admin credentials:');
    logger.info('  Email: admin@skit.edu.in');
    logger.info('  Password: Admin@123');

    process.exit(0);
  } catch (error) {
    logger.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}

export default seedDatabase;
