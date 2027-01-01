const courses = [...'ABCDEF'];
const cases = [
  'AD AF BC BE CF DE'.split(' '),
  'AB BC CD DE EA'.split(' '),
  courses.flatMap((x,i) => courses.slice(i+1).map(y => x+y))
];
function schedule(edges, method) {
  const colors = {};
  const remaining = courses.slice();
  const neighbors = x => courses.filter(y => edges.includes(x+y) || edges.includes(y+x));
  const used = x => new Set(neighbors(x).map(y => colors[y]).filter(Boolean));
  const free = x => neighbors(x).filter(y => !colors[y]).length;
  while (remaining.length) {
    remaining.sort((x,y) => {
      const tie = courses.indexOf(x)-courses.indexOf(y);
      if (method === 'DSATUR') return used(y).size-used(x).size || free(y)-free(x) || tie;
      if (method === 'Welsh-Powell') return neighbors(y).length-neighbors(x).length || tie;
      return tie;
    });
    const x = remaining.shift();
    const blocked = used(x);
    let slot = 1;
    while (blocked.has(slot)) slot++;
    colors[x] = slot;
  }
  return colors;
}
const get = id => document.getElementById(id);
function update() {
  const edges = cases[get('example').selectedIndex];
  const colors = schedule(edges, get('algorithm').value);
  const n = Math.max(...Object.values(colors));
  const conflicts = edges.filter(([x,y]) => colors[x] === colors[y]).length;
  get('pairs').textContent = 'Conflicting pairs · ' + edges.join(', ');
  get('result').textContent = n+' slots · '+conflicts+' conflicts';
  get('slots').replaceChildren(...Array.from({length:n}, (_,i) => {
    const li = document.createElement('li');
    li.textContent = 'Slot '+(i+1)+' — '+courses.filter(x => colors[x]===i+1).join(', ');
    return li;
  }));
}
document.addEventListener('change',update);
update();
