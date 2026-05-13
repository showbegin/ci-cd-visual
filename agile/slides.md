---
theme: seriph
background: https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&h=1080&fit=crop
title: Our New Release Process
info: |
  ## Agile Release Management
  A streamlined approach for faster, safer releases
class: text-center
highlighter: shiki
drawings:
  persist: false
transition: slide-left
mdc: true
---

# Our New Release Process

A streamlined approach for faster, safer releases

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer" hover="bg-white bg-opacity-10">
    Let's get started <carbon:arrow-right class="inline"/>
  </span>
</div>

---
layout: center
---

# Why Are We Changing?

<v-clicks>

- 🎯 **Faster feedback** - See your approved features in production sooner
- 🔄 **Weekly releases** - Predictable, consistent delivery schedule
- 🛡️ **Lower risk** - Smaller, more frequent releases are safer
- 🤝 **Better collaboration** - Clear roles and responsibilities

</v-clicks>

---
layout: two-cols
---

# The Old Way

<v-clicks>

- ❌ Large releases every 2-3 weeks
- ❌ Many features bundled together
- ❌ Hard to track what's being tested
- ❌ Long wait times for production
- ❌ Difficult to isolate issues

</v-clicks>

::right::

# The New Way

<v-clicks>

- ✅ Weekly releases
- ✅ Clear testing phases
- ✅ Transparent progress tracking
- ✅ Faster time to production
- ✅ Easy to identify and fix issues

</v-clicks>

---
layout: center
---

# Three Types of Work

<div class="grid grid-cols-3 gap-8 mt-12">

<div v-click class="text-center p-6 bg-blue-500 bg-opacity-10 rounded-lg">
  <div class="text-4xl mb-4">🏃</div>
  <h3 class="text-xl font-bold mb-2">Regular Features</h3>
  <p class="text-sm">Complete in 1 week</p>
  <p class="text-sm opacity-75">Weekly batch releases</p>
</div>

<div v-click class="text-center p-6 bg-orange-500 bg-opacity-10 rounded-lg">
  <div class="text-4xl mb-4">🎯</div>
  <h3 class="text-xl font-bold mb-2">Long Features</h3>
  <p class="text-sm">Take 3+ weeks</p>
  <p class="text-sm opacity-75">Hidden until ready</p>
</div>

<div v-click class="text-center p-6 bg-purple-500 bg-opacity-10 rounded-lg">
  <div class="text-4xl mb-4">🏗️</div>
  <h3 class="text-xl font-bold mb-2">Big Changes</h3>
  <p class="text-sm">Architectural updates</p>
  <p class="text-sm opacity-75">Separate environment</p>
</div>

</div>

---
layout: default
---

# Your Weekly Cycle

<div class="timeline mt-8">

<v-clicks>

<div class="flex items-start mb-6">
  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold mr-4">1</div>
  <div>
    <h3 class="text-lg font-bold">Week 1: Development Sprint</h3>
    <p class="text-sm opacity-75">Team builds features in DEV environment, analysts do technical testing</p>
  </div>
</div>

<div class="flex items-start mb-6">
  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center font-bold mr-4">2</div>
  <div>
    <h3 class="text-lg font-bold">Weekend: Sprint Moves to QA</h3>
    <p class="text-sm opacity-75">Previous sprint goes to production, new sprint enters QA environment</p>
  </div>
</div>

<div class="flex items-start mb-6">
  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold mr-4">3</div>
  <div>
    <h3 class="text-lg font-bold">Week 2: Your Testing Week (Mon-Wed preferred)</h3>
    <p class="text-sm opacity-75">Analyst provides you a list of features to test in QA environment</p>
  </div>
</div>

</v-clicks>

</div>

---
layout: center
---

# What This Means for You

<div class="grid grid-cols-2 gap-8 mt-12">

<div v-click>
  <h3 class="text-xl font-bold mb-4 text-green-500">✅ You Will</h3>
  <ul class="text-sm space-y-2">
    <li>✓ Receive a test list from analyst each week</li>
    <li>✓ Test features in QA environment (Mon-Wed)</li>
    <li>✓ Approve or reject each feature</li>
    <li>✓ See approved features live next Monday</li>
  </ul>
</div>

<div v-click>
  <h3 class="text-xl font-bold mb-4 text-blue-500">📋 You Won't</h3>
  <ul class="text-sm space-y-2">
    <li>✗ Look at Jira board directly</li>
    <li>✗ Need to understand technical details</li>
    <li>✗ Test incomplete features</li>
    <li>✗ Be surprised by production changes</li>
  </ul>
</div>

</div>

---
layout: default
---

# The Testing Board

<div class="mt-8">

```mermaid
graph LR
    A[In Progress] --> B[QA]
    B --> C[UAT]
    C --> D[Ready for Release]
    D --> E[Done]
    C -.Rejected.-> A
    
    style A fill:#e3f2fd
    style B fill:#fff3e0
    style C fill:#f3e5f5
    style D fill:#e8f5e9
    style E fill:#f5f5f5
```

<v-clicks>

- **In Progress** - Team is working on it (DEV environment)
- **QA** - Technical testing complete by analyst
- **UAT** - Ready for your testing (you'll get a list from analyst)
- **Ready for Release** - You approved it, going live next Monday
- **Done** - Live in production

**Note:** You don't need to check Jira - analyst provides you the test list

</v-clicks>

</div>

---
layout: two-cols
---

# Regular Features
## (1 week completion)

<v-clicks>

### How it works:
- Week 1: Developed and tested in DEV
- Weekend: Moves to QA environment
- Week 2 (Mon-Wed): You test in QA
- Week 2 (Thu-Fri): Team fixes issues
- Next Monday: Goes live

### Example:
"Add export button to reports"

</v-clicks>

::right::

<div v-click class="mt-16 p-6 bg-blue-500 bg-opacity-10 rounded-lg">
  <h3 class="text-lg font-bold mb-4">Your Action</h3>
  <p class="text-sm mb-4">Analyst sends you test list Monday morning</p>
  <div class="space-y-2 text-sm">
    <div class="flex items-center">
      <span class="mr-2">📋</span>
      <span>Test early in week (Mon-Wed)</span>
    </div>
    <div class="flex items-center">
      <span class="mr-2">👍</span>
      <span>Approve → Goes live next Monday</span>
    </div>
    <div class="flex items-center">
      <span class="mr-2">👎</span>
      <span>Reject → Team fixes this week</span>
    </div>
  </div>
</div>

---
layout: two-cols
---

# Long Features
## (3+ weeks)

<v-clicks>

### How it works:
- Built over multiple weeks
- Hidden from users until complete
- You test when fully ready
- Turned on when you approve

### Example:
"New customer dashboard with analytics"

</v-clicks>

::right::

<div v-click class="mt-16 p-6 bg-orange-500 bg-opacity-10 rounded-lg">
  <h3 class="text-lg font-bold mb-4">Your Action</h3>
  <p class="text-sm mb-4">Test only when team notifies you it's complete</p>
  <div class="space-y-2 text-sm">
    <div class="flex items-center">
      <span class="mr-2">🔒</span>
      <span>Hidden in production</span>
    </div>
    <div class="flex items-center">
      <span class="mr-2">🔓</span>
      <span>Visible only after approval</span>
    </div>
  </div>
</div>

---
layout: two-cols
---

# Big Changes
## (Architectural)

<v-clicks>

### How it works:
- Developed in isolation
- Tested in separate environment
- Merged when stable
- Then follows regular process

### Example:
"Migrate to new payment system"

</v-clicks>

::right::

<div v-click class="mt-16 p-6 bg-purple-500 bg-opacity-10 rounded-lg">
  <h3 class="text-lg font-bold mb-4">Your Action</h3>
  <p class="text-sm mb-4">Early preview in staging, final approval in QA</p>
  <div class="space-y-2 text-sm">
    <div class="flex items-center">
      <span class="mr-2">👀</span>
      <span>Preview in staging (optional)</span>
    </div>
    <div class="flex items-center">
      <span class="mr-2">✅</span>
      <span>Final approval in QA</span>
    </div>
  </div>
</div>

---
layout: default
---

# What If Something Goes Wrong?

<div class="mt-8 space-y-6">

<div v-click class="p-6 bg-red-500 bg-opacity-10 rounded-lg">
  <h3 class="text-xl font-bold mb-2">During Testing (Mon-Wed)</h3>
  <p>You reject the feature → Team fixes it same week → You retest Thu-Fri</p>
</div>

<div v-click class="p-6 bg-orange-500 bg-opacity-10 rounded-lg">
  <h3 class="text-xl font-bold mb-2">Late in Week (Thu-Fri)</h3>
  <p>Issue found too late → Feature removed from release → Fixed in next sprint</p>
</div>

<div v-click class="p-6 bg-purple-500 bg-opacity-10 rounded-lg">
  <h3 class="text-xl font-bold mb-2">After Production (Monday+)</h3>
  <p>Report the issue → Team can quickly hide or fix it → No need to rollback everything</p>
</div>

<div v-click class="text-center text-sm opacity-75 mt-8">
  Testing early in the week gives team time to fix issues
</div>

</div>

---
layout: default
---

# Your Testing Checklist

<div class="grid grid-cols-2 gap-8 mt-8">

<div>
  <h3 class="text-lg font-bold mb-4">Before Testing</h3>
  <ul class="text-sm space-y-2">
    <li v-click>✓ Wait for analyst's test list (Monday morning)</li>
    <li v-click>✓ Review feature descriptions provided</li>
    <li v-click>✓ Access QA environment (link provided)</li>
    <li v-click>✓ Plan to test early (Mon-Wed preferred)</li>
  </ul>
</div>

<div>
  <h3 class="text-lg font-bold mb-4">During Testing</h3>
  <ul class="text-sm space-y-2">
    <li v-click>✓ Test the business scenarios</li>
    <li v-click>✓ Verify it meets your needs</li>
    <li v-click>✓ Try edge cases</li>
    <li v-click>✓ Report issues to analyst immediately</li>
  </ul>
</div>

</div>

<div v-click class="mt-8 p-4 bg-blue-500 bg-opacity-10 rounded-lg text-center">
  <strong>Goal:</strong> Test early (Mon-Wed) so team has time to fix issues (Thu-Fri)
</div>

---
layout: center
---

# Key Benefits for You

<div class="grid grid-cols-2 gap-6 mt-12">

<div v-click class="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
  <div class="text-3xl mb-2">⚡</div>
  <h3 class="font-bold mb-2">Faster Delivery</h3>
  <p class="text-sm opacity-90">From approval to production in 3 days</p>
</div>

<div v-click class="p-6 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg">
  <div class="text-3xl mb-2">🎯</div>
  <h3 class="font-bold mb-2">Clear Focus</h3>
  <p class="text-sm opacity-90">Test only complete, ready features</p>
</div>

<div v-click class="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg">
  <div class="text-3xl mb-2">📊</div>
  <h3 class="font-bold mb-2">Full Visibility</h3>
  <p class="text-sm opacity-90">Always know what's being worked on</p>
</div>

<div v-click class="p-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-lg">
  <div class="text-3xl mb-2">🛡️</div>
  <h3 class="font-bold mb-2">Lower Risk</h3>
  <p class="text-sm opacity-90">Small releases, easy to fix issues</p>
</div>

</div>

---
layout: default
---

# Timeline Example

<div class="mt-4" style="transform: scale(1.1); transform-origin: top center;">

```mermaid
gantt
    title Your 2-Week View
    dateFormat  YYYY-MM-DD
    section Sprint 1 (Week 1)
    Development in DEV       :2026-03-10, 5d
    section Sprint 1 (Week 2)
    Your Testing (Mon-Wed)   :2026-03-17, 3d
    Team Fixes (Thu-Fri)     :2026-03-20, 2d
    section Sprint 1 Release
    Production Release       :2026-03-24, 1d
    section Sprint 2 (Week 2)
    Development in DEV       :2026-03-17, 5d
```

</div>

<div v-click class="mt-20 text-center">
  <p class="text-base font-semibold">Sprint moves to QA over weekend</p>
  <p class="text-base font-semibold">You test Mon-Wed while next sprint develops in DEV</p>
  <p class="text-base font-semibold">Team fixes Thu-Fri, releases next Monday</p>
</div>

---
layout: two-cols
---

# Questions?

<div class="space-y-6 mt-8">

<div v-click>
  <h3 class="font-bold mb-2">When do I test?</h3>
  <p class="text-sm opacity-75">Monday-Wednesday (early in the week preferred)</p>
</div>

<div v-click>
  <h3 class="font-bold mb-2">How do I know what to test?</h3>
  <p class="text-sm opacity-75">Analyst sends you a test list Monday morning</p>
</div>

<div v-click>
  <h3 class="font-bold mb-2">What if I'm not available Mon-Wed?</h3>
  <p class="text-sm opacity-75">Coordinate with analyst - but team needs time to fix issues</p>
</div>

</div>

::right::

<div class="space-y-6 mt-8">

<div v-click>
  <h3 class="font-bold mb-2">What if I find a bug?</h3>
  <p class="text-sm opacity-75">Report immediately - team can fix Thu-Fri if found early</p>
</div>

<div v-click>
  <h3 class="font-bold mb-2">Do I check Jira board?</h3>
  <p class="text-sm opacity-75">No - analyst provides you the formal test list</p>
</div>

<div v-click>
  <h3 class="font-bold mb-2">Who do I contact?</h3>
  <p class="text-sm opacity-75">Your analyst will guide you through the process</p>
</div>

</div>

---
layout: center
class: text-center
---

# Ready to Start?

<div class="mt-12">

<div v-click class="text-6xl mb-8">🚀</div>

<div v-click>
  <h2 class="text-2xl font-bold mb-4">Next Steps</h2>
  <ol class="text-left inline-block text-sm space-y-2">
    <li>1. Access to QA environment will be provided</li>
    <li>2. First test list: Next Monday morning from analyst</li>
    <li>3. Test early in the week (Mon-Wed preferred)</li>
    <li>4. Questions? Ask your analyst anytime!</li>
  </ol>
</div>

</div>

<div v-click class="mt-12 text-sm opacity-75">
  Thank you for your participation! 🙏
</div>
