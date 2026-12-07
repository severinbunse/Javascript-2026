
const SHEET_ID = '1YH-Hz05q7BfhJsSLuzg3k47cXq1XRvt0jqhTSgSnm7M';

function parseCSV(text) {
  const rows = [];
  let row = [];
  let value = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (char === '"') inQuotes = false;
      else value += char;
    } else if (char === '"') inQuotes = true;
    else if (char === ',') { row.push(value); value = ''; }
    else if (char === '\n') { row.push(value); rows.push(row); row = []; value = ''; }
    else if (char !== '\r') value += char;
  }
  if (value || row.length) { row.push(value); rows.push(row); }
  return rows;
}

function link(href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  return a;
}

async function loadStudentProjects(section) {
  const url = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(section.dataset.sheet);

  try {
    const response = await fetch(url);
    const rows = parseCSV(await response.text()).slice(1);

    const students = rows
      .map(function (row) { return { name: row[0].trim(), url: (row[1] || '').trim() }; })
      .filter(function (student) { return student.name; });

    if (!students.some(function (student) { return student.url; })) return;

    const p = document.createElement('p');
    students.forEach(function (student, i) {
      if (i > 0) p.append(', ');
      if (student.url) {
        p.append(link(student.url, student.name));
      } else {
        p.append(student.name);
      }
    });

    section.replaceChildren(p);
  } catch (error) {
  }
}

document.querySelectorAll('.student-projects[data-sheet]').forEach(loadStudentProjects);
