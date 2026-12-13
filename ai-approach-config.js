/* =========================================================
   HOW I WORK WITH AI — content (edit here, not in HTML).

   tools   one entry per tool. `use` is the tooltip. They always
           appear in this order, so shared tools stay put.
           icon: file in assets/tools/   tile: app icon background
           scale: logo size in the tile  canvas: selection frame
   steps   the activities, in order. `tools` lists tool keys.
           art: frame | clarify | prototype | slice | iterate
           (drawn in ai-workflow.js)
   ========================================================= */
window.AI_APPROACH = {
  tools: {
    'claude':        { name: 'Claude',        icon: 'claude-light.svg', tile: '#D97757', scale: 0.6,  use: 'I use Claude to challenge assumptions, synthesize research, explore customer behavior, and pressure-test product decisions.' },
    'claude-design': { name: 'Claude Design', icon: 'claude.svg',       tile: '#F0EEE6', scale: 0.42, canvas: true, use: 'I explore visual directions, interaction concepts, and high-fidelity prototypes to evaluate ideas quickly.' },
    'figma-agents':  { name: 'Figma Agents',  icon: 'figma.svg',        tile: '#1E1E1E', scale: 0.56, use: 'I explore AI-assisted design workflows, accelerate repetitive tasks, and work with existing components and design systems.' },
    'claude-code':   { name: 'Claude Code',   icon: 'claude-code.svg',  tile: '#262624', scale: 0.62, use: 'I build functional experiences in my own development environment, with real interactions, conditional logic, and reusable components.' },
    'chatgpt':       { name: 'ChatGPT',       icon: 'openai.svg',       tile: '#FFFFFF', scale: 0.6,  use: 'I explore product strategy, human psychology, problem framing, and alternative perspectives.' },
    'codex':         { name: 'Codex',         icon: 'codex.svg',        tile: '#FFFFFF', scale: 0.86, use: 'I use Codex to implement features, explore technical solutions, troubleshoot code, and refine working experiences.' }
  },
  steps: [
    {
      id: 'frame', art: 'frame', title: 'Frame',
      line: 'Understand the problem and define the outcome.',
      question: 'What are we trying to accomplish, and for whom?',
      approach: 'I align customer needs with business objectives, identify the behavior we want to influence, and establish what success looks like.',
      ai: 'I use AI to challenge problem statements, explore different perspectives, and identify gaps in my thinking.',
      tools: ['chatgpt', 'claude']
    },
    {
      id: 'clarify', art: 'clarify', title: 'Clarify',
      line: 'Reduce ambiguity and identify what matters.',
      question: 'What do we need to learn before moving forward?',
      approach: 'I explore customer behavior, synthesize available evidence, challenge assumptions, and identify the biggest uncertainties standing in our way.',
      ai: 'I use AI as a thinking partner to organize research, pressure-test hypotheses, and uncover potential blind spots.',
      tools: ['claude', 'chatgpt']
    },
    {
      id: 'prototype', art: 'prototype', title: 'Prototype',
      line: 'Make ideas tangible, quickly.',
      question: 'What’s the fastest way to experience this idea?',
      approach: 'I explore multiple directions and move into functional prototypes early, evaluating the experience through real interactions, content, and product behavior.',
      ai: 'I use AI-assisted design and development tools to explore alternatives and bring ideas to life directly in my development environment.',
      tools: ['claude-design', 'figma-agents', 'claude-code']
    },
    {
      id: 'slice', art: 'slice', title: 'Test a thin slice',
      line: 'Build just enough to learn something meaningful.',
      question: 'What’s the smallest experience that could test our hypothesis?',
      approach: 'I focus on a narrow, end-to-end experience that customers can actually use, allowing the team to evaluate an assumption before investing in a larger solution.',
      ai: 'I use AI-assisted development to build functional experiments, explore conditional logic, and quickly evaluate different scenarios.',
      tools: ['claude-code', 'codex']
    },
    {
      id: 'iterate', art: 'iterate', title: 'Iterate',
      line: 'Learn from behavior and improve the experience.',
      question: 'What did we learn, and what should change?',
      approach: 'I combine customer feedback, behavioral data, and business outcomes to understand what worked, what didn’t, and where to focus next.',
      ai: 'I use AI to organize feedback, investigate possible explanations, explore improvements, and accelerate implementation.',
      tools: ['claude', 'chatgpt', 'codex']
    }
  ]
};
