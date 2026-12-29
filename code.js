
const activities = [];

const summary = {
  Zendesk: {
    amount: 0,
    hours: 0
  },
  Feedback: {
    amount: 0,
    hours: 0
  },
  Meeting: {
    amount: 0,
    hours: 0
  },
  Email: {
    amount: 0,
    hours: 0
  },
  Trends: {
    amount: 0,
    hours: 0
  },
  Calls: {
    amount: 0,
    hours: 0
  }
};

const qaFilter = document.getElementById('qa-filter');
const activityQA = document.getElementById('activity-qa');
const activityType = document.getElementById('activity-type');
const activityQuantity = document.getElementById('activity-quantity');

const startHour = document.getElementById('start-hour');
const startMinute = document.getElementById('start-minute');
const startPeriod = document.getElementById('start-period');

const endHour = document.getElementById('end-hour');
const endMinute = document.getElementById('end-minute');
const endPeriod = document.getElementById('end-period');

const activityDetails = document.getElementById('activity-details');
const saveBtn = document.getElementById('save-btn');
const activityList = document.getElementById('activity-list');
const timelineTrack = document.getElementById('timeline-track');
const busyMeta = document.getElementById('busy-meta');
const selectedDate = document.getElementById('selected-date');

const zendeskValue = document.getElementById('zendesk-value');
const zendeskTime = document.getElementById('zendesk-time');

const callsValue = document.getElementById('calls-value');
const callsTime = document.getElementById('calls-time');

const feedbackValue = document.getElementById('feedback-value');
const feedbackTime = document.getElementById('feedback-time');

const meetingValue = document.getElementById('meeting-value');
const meetingTime = document.getElementById('meeting-time');

const emailValue = document.getElementById('email-value');
const emailTime = document.getElementById('email-time');

const trendsValue = document.getElementById('trends-value');
const trendsTime = document.getElementById('trends-time');


function roundToTwoDecimals(number) {
  return Number(number.toFixed(2));
}


function removeActivity(id) {
  const index = activities.findIndex(item => item.id === id);

  if (index !== -1) {
    activities.splice(index, 1);
  }
}


function getPSTDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}


function getPSTFormattedDate() {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date());
}


function convertTime(time) {
  if (typeof time !== 'string') {
    throw new Error('La hora debe ser un texto (string)');
  }

  const parts = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!parts) {
    throw new Error('Formato de hora inválido');
  }

  let hours = Number(parts[1]);
  const minutes = Number(parts[2]);
  const period = parts[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  const date = getPSTDate();

  return `${date}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
}


function getDecimalTime(time) {
  if (typeof time !== 'string') {
    throw new Error('La hora debe ser un texto (string)');
  }

  const parts = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!parts) {
    throw new Error('Formato inválido');
  }

  let hours = Number(parts[1]);
  const minutes = Number(parts[2]);
  const period = parts[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours + minutes / 60;
}


function subtractHours(start, end) {
  const difference = new Date(end) - new Date(start);
  return difference / (1000 * 60 * 60);
}


function createActivityCard(id, activity, quantity, qa, start, end, details) {

  const taskColors = {
    "Zendesk": "blue",
    "Calls": "pink",
    "Feedback provided": "purple",
    "Meeting attended": "teal",
    "Email request": "amber",
    "Trends": "rose"
  };

  const colorClass = taskColors[activity];

  const card = document.createElement('div');
  card.classList.add('activity-card', `border-${colorClass}`);
  card.id = id;

  const totalHours = subtractHours(convertTime(start), convertTime(end));

  card.innerHTML = `
    <div class="activity-top">
      <div>
        <div class="activity-title">
          ${activity} × ${quantity}
        </div>

        <div class="activity-meta">
          ${qa} · ${start}–${end} · ${roundToTwoDecimals(totalHours)} hours
        </div>
      </div>

      <button type="button" class="dismiss-btn" aria-label="Remove activity">
        &times;
      </button>
    </div>

    <p class="activity-desc">
      ${details}
    </p>
  `;

  card.querySelector('.dismiss-btn').addEventListener('click', () => {
    card.remove();
    deleteActivityTimeline(id);
    removeActivity(id);

    busyMeta.innerHTML = `🕒 Busy time: <strong>${roundToTwoDecimals(calculateTotal())}h</strong> · ${activities.length} tasks`;
  });

  activityList.appendChild(card);
}


function createActivityTimeline(type, start, end, id) {

  const taskColors = {
    "Zendesk": "blue",
    "Calls": "pink",
    "Feedback provided": "purple",
    "Meeting attended": "teal",
    "Email request": "amber",
    "Trends": "rose"
  };

  const startDecimal = getDecimalTime(start);
  const endDecimal = getDecimalTime(end);

  const startPercent = ((startDecimal - 7) * 100) / 14;
  const widthPercent = ((endDecimal - startDecimal) * 100) / 14;

  const colorClass = taskColors[type];

  const line = document.createElement('div');
  line.id = id;

  line.innerHTML = `
    <span class="timeline-seg seg-${colorClass}"
      style="left: ${startPercent}%; width: ${widthPercent}%;">
    </span>
  `;

  timelineTrack.appendChild(line);
}


function deleteActivityTimeline(id) {
  document.getElementById(id).remove();
}


function calculateTotal() {

  let productivity = 0;
  let subtotal = 0;

  Object.values(summary).forEach((item) => {
    item.amount = 0;
    item.hours = 0;
  });

  activities.forEach((item) => {

    subtotal = subtractHours(item.start, item.end);

    switch (item.task) {

      case "Zendesk":
        summary.Zendesk.amount++;
        summary.Zendesk.hours += subtotal;
        productivity += subtotal;
        break;

      case "Feedback provided":
        summary.Feedback.amount++;
        summary.Feedback.hours += subtotal;
        productivity += subtotal;
        break;

      case "Meeting attended":
        summary.Meeting.amount++;
        summary.Meeting.hours += subtotal;
        productivity += subtotal;
        break;

      case "Email request":
        summary.Email.amount++;
        summary.Email.hours += subtotal;
        productivity += subtotal;
        break;

      case "Trends":
        summary.Trends.amount++;
        summary.Trends.hours += subtotal;
        productivity += subtotal;
        break;

      case "Calls":
        summary.Calls.amount++;
        summary.Calls.hours += subtotal;
        productivity += subtotal;
        break;

      default:
        console.log("Actividad no encontrada");
    }
  });

  updateKPI();

  return productivity;
}


function updateKPI() {

  zendeskValue.innerHTML = summary.Zendesk.amount;
  zendeskTime.innerHTML = `🕒 ${roundToTwoDecimals(summary.Zendesk.hours)}h`;

  callsValue.innerHTML = summary.Calls.amount;
  callsTime.innerHTML = `🕒 ${roundToTwoDecimals(summary.Calls.hours)}h`;

  feedbackValue.innerHTML = summary.Feedback.amount;
  feedbackTime.innerHTML = `🕒 ${roundToTwoDecimals(summary.Feedback.hours)}h`;

  meetingValue.innerHTML = summary.Meeting.amount;
  meetingTime.innerHTML = `🕒 ${roundToTwoDecimals(summary.Meeting.hours)}h`;

  emailValue.innerHTML = summary.Email.amount;
  emailTime.innerHTML = `🕒 ${roundToTwoDecimals(summary.Email.hours)}h`;

  trendsValue.innerHTML = summary.Trends.amount;
  trendsTime.innerHTML = `🕒 ${roundToTwoDecimals(summary.Trends.hours)}h`;
}


const createActivity = (id, start, end, assignee, task, description) => {

  return {
    id,
    start,
    end,
    assignee,
    task,
    description
  };
};


selectedDate.innerHTML = getPSTFormattedDate();


saveBtn.addEventListener('click', () => {

  const startTime = `${startHour.value}:${startMinute.value} ${startPeriod.value}`;
  const endTime = `${endHour.value}:${endMinute.value} ${endPeriod.value}`;

  const startISO = convertTime(startTime);
  const endISO = convertTime(endTime);

  const id = crypto.randomUUID();

  if (subtractHours(startTime, endTime) <= 0) {

    alert("end hour must be higher than open hour");

  } else {

    const newActivity = createActivity(
      id,
      startISO,
      endISO,
      activityQA.value,
      activityType.value,
      activityDetails.value
    );

    createActivityCard(
      id,
      activityType.value,
      activityQuantity.value,
      activityQA.value,
      startTime,
      endTime,
      activityDetails.value
    );

    createActivityTimeline(
      activityType.value,
      startTime,
      endTime,
      id
    );

    activities.push(newActivity);

    busyMeta.innerHTML = `🕒 Busy time: <strong>${roundToTwoDecimals(calculateTotal())}h</strong> · ${activities.length} tasks`;

    activityDetails.value = "";
    console.log(activities)
  }
});
