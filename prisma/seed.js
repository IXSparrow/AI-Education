const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.subscription.deleteMany({});
  await prisma.parentReport.deleteMany({});
  await prisma.careerProfile.deleteMany({});
  await prisma.note.deleteMany({});
  await prisma.progress.deleteMany({});
  await prisma.quizAttempt.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.lesson.deleteMany({});
  await prisma.chapter.deleteMany({});
  await prisma.subject.deleteMany({});
  await prisma.school.deleteMany({});
  await prisma.studentProfile.deleteMany({});
  await prisma.parentProfile.deleteMany({});
  await prisma.teacherProfile.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.conversation.deleteMany({});
  await prisma.studyPlan.deleteMany({});
  await prisma.user.deleteMany({});

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create a School
  const school = await prisma.school.create({
    data: {
      name: 'Universe Academy of Science',
      location: 'New York, USA',
      subscriptionPlan: 'School Plan',
    },
  });

  // 2. Create Users
  const superAdmin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      email: 'admin@aiedu.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    },
  });

  const schoolAdmin = await prisma.user.create({
    data: {
      name: 'School Principal',
      email: 'principal@aiedu.com',
      password: hashedPassword,
      role: 'SCHOOL_ADMIN',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    },
  });

  const teacherUser = await prisma.user.create({
    data: {
      name: 'Dr. Sarah Carter',
      email: 'teacher@aiedu.com',
      password: hashedPassword,
      role: 'TEACHER',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      name: 'Alex Johnson',
      email: 'student@aiedu.com',
      password: hashedPassword,
      role: 'STUDENT',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
    },
  });

  const parentUser = await prisma.user.create({
    data: {
      name: 'Robert Johnson',
      email: 'parent@aiedu.com',
      password: hashedPassword,
      role: 'PARENT',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    },
  });

  // 3. Create Profiles
  const teacherProfile = await prisma.teacherProfile.create({
    data: {
      userId: teacherUser.id,
      subjects: 'Physics, Mathematics',
      schoolId: school.id,
    },
  });

  const parentProfile = await prisma.parentProfile.create({
    data: {
      userId: parentUser.id,
    },
  });

  const studentProfile = await prisma.studentProfile.create({
    data: {
      userId: studentUser.id,
      grade: 'Grade 12',
      board: 'CBSE',
      targetExam: 'IIT-JEE / SAT',
      learningStyle: 'Visual and Example-Based',
      weakSubjects: 'Physics',
      strongSubjects: 'Mathematics, Chemistry',
      goals: 'Score above 95% in final exams and get admission to MIT.',
      parentId: parentProfile.id,
    },
  });

  // 4. Subscriptions
  await prisma.subscription.create({
    data: {
      userId: studentUser.id,
      plan: 'Student Pro',
      status: 'active',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year expiry
    },
  });

  // 5. Create Subjects, Chapters, Lessons
  // Subject 1: Physics
  const physics = await prisma.subject.create({
    data: {
      name: 'Physics',
      grade: 'Grade 12',
    },
  });

  const mechanics = await prisma.chapter.create({
    data: {
      subjectId: physics.id,
      title: 'Rotational Mechanics',
      description: 'Understanding torque, angular momentum, moment of inertia, and rotational dynamics.',
    },
  });

  const lesson1 = await prisma.lesson.create({
    data: {
      chapterId: mechanics.id,
      title: 'Torque and Equilibrium',
      content: `Torque, also called the moment of force, is the rotational equivalent of linear force. It represents the capability of a force to produce change in the rotational motion of the body.

### Mathematical Formulation
Mathematically, torque ($\\tau$) is defined as the cross product of the position vector ($r$) and the force vector ($F$):
$$\\tau = r \\times F = r F \\sin(\\theta)$$
where $\\theta$ is the angle between the position vector and the force vector.

### Conditions for Static Equilibrium
For a rigid body to be in complete static equilibrium, two conditions must be satisfied:
1. **Translational Equilibrium**: The vector sum of all external forces acting on the body must be zero.
   $$\\sum F = 0$$
2. **Rotational Equilibrium**: The vector sum of all external torques acting on the body about any axis must be zero.
   $$\\sum \\tau = 0$$

### Example
Consider a seesaw of length 4 meters. A child weighing 30 kg sits on one end. To balance the seesaw, a child weighing 40 kg must sit at what distance from the pivot?
Using $\\tau_1 = \\tau_2$:
$$30 \\times g \\times 2 = 40 \\times g \\times x \\implies x = 1.5 \\text{ meters}.$$`,
      difficulty: 'Medium',
      estimatedTime: 25,
    },
  });

  const lesson2 = await prisma.lesson.create({
    data: {
      chapterId: mechanics.id,
      title: 'Angular Momentum',
      content: `Angular momentum is a vector quantity that represents the product of a body's rotational inertia and rotational velocity about a particular axis.

### Equation
For a point mass, angular momentum ($L$) is:
$$L = r \\times p = m(r \\times v)$$
For a rigid body, it is:
$$L = I \\omega$$
where $I$ is the moment of inertia and $\\omega$ is the angular velocity.

### Conservation of Angular Momentum
If the net external torque acting on a system is zero, the total angular momentum of the system remains constant:
$$I_1 \\omega_1 = I_2 \\omega_2$$

### Real-world Application
A figure skater pulls her arms in to spin faster. By reducing her radius, she decreases her moment of inertia ($I$). To conserve angular momentum, her angular velocity ($\\omega$) must increase.`,
      difficulty: 'Hard',
      estimatedTime: 30,
    },
  });

  // Subject 2: Mathematics
  const math = await prisma.subject.create({
    data: {
      name: 'Mathematics',
      grade: 'Grade 12',
    },
  });

  const calculus = await prisma.chapter.create({
    data: {
      subjectId: math.id,
      title: 'Limits and Derivatives',
      description: 'The foundation of Calculus. Learning about rates of change, continuity, and differential equations.',
    },
  });

  await prisma.lesson.create({
    data: {
      chapterId: calculus.id,
      title: 'Concept of Limits',
      content: `A limit is the value that a function approach as the input approaches some value. Limits are essential to calculus and are used to define continuity, derivatives, and integrals.

### Formal Definition
We say that the limit of $f(x)$ as $x$ approaches $c$ is $L$:
$$\\lim_{x \\to c} f(x) = L$$
if for every $\\epsilon > 0$ there exists a $\\delta > 0$ such that if $0 < |x - c| < \\delta$, then $|f(x) - L| < \\epsilon$.

### Important Limits
1. $\\lim_{x \\to 0} \\frac{\\sin(x)}{x} = 1$
2. $\\lim_{x \\to 0} \\frac{e^x - 1}{x} = 1$`,
      difficulty: 'Easy',
      estimatedTime: 20,
    },
  });

  // 6. Create Quizzes and Questions
  const physicsQuiz = await prisma.quiz.create({
    data: {
      subjectId: physics.id,
      chapterId: mechanics.id,
      title: 'Rotational Mechanics Quiz 1',
      difficulty: 'Medium',
    },
  });

  await prisma.question.create({
    data: {
      quizId: physicsQuiz.id,
      question: 'What is the torque produced by a force of 50 N acting perpendicularly at the end of a 0.5 m long wrench?',
      options: JSON.stringify([
        '10 N-m',
        '25 N-m',
        '50 N-m',
        '100 N-m'
      ]),
      answer: '25 N-m',
      explanation: 'Torque is given by the formula: Torque = Force x distance x sin(theta). Here, Force = 50 N, distance = 0.5 m, and theta = 90 degrees (perpendicular). Therefore, Torque = 50 * 0.5 * sin(90) = 25 N-m.',
    },
  });

  await prisma.question.create({
    data: {
      quizId: physicsQuiz.id,
      question: 'A figure skater pulls her arms inward. What happens to her moment of inertia and rotational speed?',
      options: JSON.stringify([
        'Moment of inertia increases, rotational speed increases',
        'Moment of inertia decreases, rotational speed decreases',
        'Moment of inertia decreases, rotational speed increases',
        'Moment of inertia increases, rotational speed decreases'
      ]),
      answer: 'Moment of inertia decreases, rotational speed increases',
      explanation: 'By pulling her arms in, her mass is distributed closer to the axis of rotation, which decreases her moment of inertia (I). Since there is no external torque, angular momentum (L = I * omega) is conserved, which means her angular velocity (omega) or rotational speed must increase.',
    },
  });

  // 7. Create Progress and Notes for Student
  await prisma.progress.create({
    data: {
      studentId: studentUser.id,
      subjectId: physics.id,
      chapterId: mechanics.id,
      masteryScore: 65.0,
      weaknessScore: 35.0,
    },
  });

  await prisma.progress.create({
    data: {
      studentId: studentUser.id,
      subjectId: math.id,
      chapterId: calculus.id,
      masteryScore: 88.0,
      weaknessScore: 12.0,
    },
  });

  await prisma.note.create({
    data: {
      studentId: studentUser.id,
      title: 'My Notes on Rotational Kinematics',
      content: 'Important points to remember:\n- Angular velocity (omega) is d(theta)/dt.\n- Angular acceleration (alpha) is d(omega)/dt.\n- Equations of rotational kinematics are analogous to linear kinematics:\n  1. omega = omega_0 + alpha * t\n  2. theta = theta_0 + omega_0 * t + 0.5 * alpha * t^2',
      sourceType: 'text',
    },
  });

  // 8. Create a study plan for the student
  await prisma.studyPlan.create({
    data: {
      studentId: studentUser.id,
      title: 'Weekly Revision Plan',
      dailyTasks: JSON.stringify([
        { day: 'Monday', task: 'Revise Torque and static equilibrium formulas.' },
        { day: 'Tuesday', task: 'Complete 5 practice questions on Angular Momentum.' },
        { day: 'Wednesday', task: 'Attempt Rotational Mechanics Quiz.' },
        { day: 'Thursday', task: 'Review weak concepts in Physics and make summary cards.' },
        { day: 'Friday', task: 'Start Concept of Limits lesson in Mathematics.' },
      ]),
      startDate: new Date(),
      endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'active',
    },
  });

  // 9. Parent Report
  await prisma.parentReport.create({
    data: {
      parentId: parentUser.id,
      studentId: studentUser.id,
      summary: 'Alex is performing very well in Mathematics (Limits and Derivatives), demonstrating a mastery score of 88%. However, he is struggling in Physics, particularly in Rotational Mechanics, where his current mastery is 65%. His study duration has been consistent, averaging 1.5 hours daily.',
      weakAreas: 'Torque applications, Angular Momentum conservation questions',
      improvements: 'Recommend focused practice on Torque numeric problems. Provide visual simulations for rotational kinetics. Schedule a dedicated 1-on-1 AI Tutor session for Rotational Mechanics.',
    },
  });

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
