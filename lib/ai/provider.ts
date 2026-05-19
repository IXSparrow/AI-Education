import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const isPlaceholder = !apiKey || apiKey === 'placeholder-gemini-key' || apiKey.startsWith('placeholder');

let genAI: any = null;
if (!isPlaceholder && apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
  } catch (e) {
    console.error('Failed to initialize GoogleGenerativeAI:', e);
  }
}

export async function generateText(prompt: string, systemInstruction?: string): Promise<string> {
  if (isPlaceholder || !genAI) {
    return mockAIService(prompt, systemInstruction);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      ...(systemInstruction ? { systemInstruction } : {}),
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error, falling back to mock response:', error);
    return mockAIService(prompt, systemInstruction);
  }
}

function mockAIService(prompt: string, systemInstruction?: string): string {
  const promptLower = prompt.toLowerCase();
  
  // 1. QUIZ GENERATION AGENT
  if (promptLower.includes('quiz') || promptLower.includes('multiple choice') || promptLower.includes('question')) {
    return JSON.stringify([
      {
        question: "What is the relation between Torque (τ), Force (F), and Distance (r) from the axis of rotation?",
        options: ["τ = F * r * sin(θ)", "τ = F / r", "τ = F * r^2", "τ = F^2 * r"],
        answer: "τ = F * r * sin(θ)",
        explanation: "Torque is the rotational analogue of linear force and is defined as the cross product of the position vector (r) and the force vector (F). Thus, its magnitude is given by τ = F * r * sin(θ), where θ is the angle between the force and the position vector."
      },
      {
        question: "Under what condition is angular momentum conserved in a system?",
        options: [
          "When net external force is zero",
          "When net external torque is zero",
          "When rotational kinetic energy is constant",
          "When moment of inertia is constant"
        ],
        answer: "When net external torque is zero",
        explanation: "According to the rotational analogue of Newton's second law, the net external torque is equal to the rate of change of angular momentum (dL/dt). If net external torque is zero, dL/dt = 0, which means the total angular momentum (L) remains constant."
      },
      {
        question: "What is the moment of inertia of a thin uniform hoop of mass M and radius R about its central axis?",
        options: ["1/2 M R^2", "M R^2", "2/3 M R^2", "1/12 M R^2"],
        answer: "M R^2",
        explanation: "For a thin uniform hoop (or cylinder), all mass is distributed at exactly distance R from the axis of rotation. Summing m_i * r_i^2 for all points yields exactly M * R^2."
      }
    ]);
  }

  // 2. NOTES GENERATION AGENT
  if (promptLower.includes('note') || promptLower.includes('summarize') || promptLower.includes('flashcard')) {
    return JSON.stringify({
      summary: "This topic focuses on Rotational Kinetics, including Torque, Moment of Inertia, and Angular Momentum. These concepts govern how rigid bodies rotate and balance in physical systems.",
      notes: "### Key Formulas and Theorems\n- **Torque**: $\\tau = r F \\sin(\\theta)$ (expressed in Newton-meters)\n- **Rotational Work**: $W = \\tau \\theta$\n- **Rotational Inertia (Moment of Inertia)**: $I = \\sum m_i r_i^2$. Measures resistance to rotational acceleration.\n- **Angular Momentum**: $L = I \\omega$\n- **Parallel Axis Theorem**: $I = I_{cm} + M d^2$\n\n### Application Rules\n1. Always identify the pivot point (axis of rotation) first.\n2. Note direction of torque (clockwise is usually negative, counter-clockwise is positive).\n3. Keep track of conservation laws—especially Angular Momentum when no external torques act.",
      flashcards: [
        { front: "What is Torque?", back: "The rotational equivalent of force, calculating the tendency of a force to rotate a body about an axis. Formula: τ = r * F * sin(θ)" },
        { front: "Define Moment of Inertia", back: "A quantity expressing a body's tendency to resist angular acceleration, which is the sum of the products of the mass of each particle in the body with the square of its distance from the axis of rotation." },
        { front: "State Conservation of Angular Momentum", back: "If the net external torque on a system is zero, the total angular momentum remains constant (I1 * ω1 = I2 * ω2)." }
      ],
      importantQuestions: [
        { question: "Explain why a diver spins faster when they tuck their body in.", answer: "Tucking the body in brings mass closer to the rotational axis, decreasing the moment of inertia (I). Since net external torque is zero, angular momentum (L = I * ω) is conserved. Therefore, angular velocity (ω) must increase." },
        { question: "Derive the torque required to accelerate a solid cylinder of mass M and radius R at 5 rad/s^2.", answer: "The moment of inertia of a solid cylinder is I = 0.5 * M * R^2. Since torque τ = I * α, the torque is τ = 0.5 * M * R^2 * 5 = 2.5 * M * R^2 N-m." }
      ]
    });
  }

  // 3. CAREER COUNSELOR AGENT
  if (promptLower.includes('career') || promptLower.includes('roadmap') || promptLower.includes('job') || promptLower.includes('interest')) {
    return JSON.stringify({
      suggestedCareers: [
        { title: "Robotics & Automation Engineer", match: "95%", desc: "Focuses on designing, building, and programming autonomous systems, combining rotational physics, control systems, and mechanical design." },
        { title: "Aerospace Structural Engineer", match: "88%", desc: "Analyzes and designs aircraft and spacecraft structural components under rotational torque, gravity, and stress." },
        { title: "Game Physics Engine Developer", match: "82%", desc: "Implements physics simulations (collision, friction, angular dynamics) for gaming and virtual reality engines." }
      ],
      roadmap: [
        { phase: "Months 1-3: Core Foundations", detail: "Strengthen vector calculus, linear algebra, and classical mechanics (torque, momentum). Start learning C++ or Python." },
        { phase: "Months 4-6: Simulation & Systems", detail: "Build 2D rotational simulations. Learn Robot Operating System (ROS) or CAD design software." },
        { phase: "Months 7-12: Intermediate Projects", detail: "Design a simple robotic arm project or contribute to a physics-engine library. Prepare for engineering entrance examinations." }
      ],
      skills: ["Analytical Mechanics", "MATLAB / Python Programming", "CAD Modeling", "Feedback Control Systems"],
      exams: ["SAT / ACT for US admissions", "Advanced Placement (AP) Physics C", "IIT-JEE / Engineering Entrance Tests"],
      disclaimer: "These suggestions are based on current academic performance and stated interests. Career paths are dynamic, and you should explore multiple subjects before committing."
    });
  }

  // 4. PROGRESS ANALYTICS AGENT
  if (promptLower.includes('progress') || promptLower.includes('mastery') || promptLower.includes('weakness')) {
    return JSON.stringify({
      weakAreas: ["Torque Calculations in Non-perpendicular forces", "Conservation of Angular Momentum involving collapsing systems"],
      strongAreas: ["Translational static equilibrium", "Moment of inertia calculations for standard geometries"],
      nextStudyPlan: [
        "Day 1: Solve 10 problems on non-perpendicular torque (τ = r * F * sinθ).",
        "Day 2: Watch visual simulation on figure skater conservation of angular momentum.",
        "Day 3: Take a micro-quiz on mechanics chapter."
      ]
    });
  }

  // 5. PARENT REPORT AGENT
  if (promptLower.includes('parent') || promptLower.includes('weekly report')) {
    return JSON.stringify({
      summary: "Alex is making steady progress but is showing some difficulty in visualizing angular momentum conservation. His dedication is high, studying 8 hours this week.",
      weakAreas: "Rotational dynamics, Torque calculations with angles",
      improvements: "We recommend focusing on physics numeric problem solvers and visual simulators for another 2 hours next week. He has mastered the calculus part in limits.",
      actionPlan: "Have Alex explain the 'figure skater spinning' experiment to you to test his conceptual understanding."
    });
  }

  // 6. TEACHER AGENT
  if (promptLower.includes('teacher') || promptLower.includes('lesson plan') || promptLower.includes('question paper')) {
    return JSON.stringify({
      lessonPlan: "### Lesson Plan: Introduction to Rotational Inertia\n- **Duration**: 60 Minutes\n- **Objectives**: Define moment of inertia, calculate it for point masses, and introduce standard formulas.\n- **Timeline**:\n  - 0-10m: Recall linear mass and inertia.\n  - 10-30m: Define rotational inertia formulas with examples.\n  - 30-50m: Hands-on derivation for ring and disk.\n  - 50-60m: Summary and Exit ticket quiz.",
      questionPaper: "### Class Assessment: Rotational Mechanics (15 Marks)\n1. (3 Marks) Define Torque. Give its SI unit.\n2. (5 Marks) Calculate the moment of inertia of 4 masses (2kg each) placed at the corners of a square of side 1m about an axis passing through the center perpendicular to the square plane.\n3. (7 Marks) State and prove the law of conservation of angular momentum with an example.",
      weakTopicReport: "Most students are struggling with applying the Parallel Axis Theorem. Re-teaching this topic with graphic visual aids is recommended."
    });
  }

  // 7. DEFAULT AI TUTOR AGENT
  return `### Understanding Your Doubt

Let's break down your question about **Rotational Dynamics** step by step.

To understand torque and angular momentum, we must connect them to their linear counterparts:
- **Mass ($m$)** becomes **Moment of Inertia ($I$)**
- **Force ($F$)** becomes **Torque ($\\tau$)**
- **Linear Velocity ($v$)** becomes **Angular Velocity ($\\omega$)**

#### 1. How Torque Works
When you push a door, you apply a force. The rotation depends on two things:
1. **How hard you push (Force, $F$)**
2. **Where you push (Distance from hinges, $r$)**

This is why the torque equation is:
$$\\tau = r F \\sin(\\theta)$$
If you push right at the hinge ($r = 0$), the door won't rotate no matter how hard you push.

#### 2. Let's Apply an Example
Imagine a wrench of length $20\\text{ cm}$ ($0.2\\text{ m}$). You apply a force of $50\\text{ N}$ perpendicular to the wrench.
$$\\tau = 0.2\\text{ m} \\times 50\\text{ N} \\times \\sin(90^\\circ) = 10\\text{ N-m}$$

#### 3. Practice this yourself
Try calculating the torque if you push the same wrench at a $30^\\circ$ angle instead. (Hint: $\\sin(30^\\circ) = 0.5$). What is the torque?

*Type your answer below and we can check it together!*`;
}
