const group = document.querySelector('.filters');
const controls = [...group.querySelectorAll('button[data-filter]')];
const nodes = [...document.querySelectorAll('.bridgegrid article[data-fields]')];
const status = document.querySelector('#filter-status');
const labels = {all:'all disciplines',agri:'AgriLib',wave:'WaveLib',energy:'EnergyLib'};
function select(field) {
  let visible = 0;
  for (const node of nodes) {
    node.hidden = field !== 'all' && !node.dataset.fields.split(' ').includes(field);
    if (!node.hidden) visible++;
  }
  for (const control of controls) control.setAttribute('aria-pressed', String(control.dataset.filter === field));
  status.textContent = 'Showing ' + visible + ' proposed bridges for ' + labels[field] + '.';
}
group.hidden = false;
for (const control of controls) control.addEventListener('click', () => select(control.dataset.filter));
select('all');
