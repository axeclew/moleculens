/* MolecuLens: browser-only PDB exploration powered by NGL and RCSB PDB. */
const stage = new NGL.Stage('viewer', { backgroundColor: '#ffffff', quality: 'high' });
let component = null, representation = null, requestNumber = 0;
const $ = (id) => document.getElementById(id);
const known = { '1CRN':'Crambin · plant seed protein', '1BNA':'B-DNA dodecamer', '4HHB':'Human deoxyhemoglobin' };
function setStatus(title, detail, error = false) { $('status-title').textContent=title; $('status-detail').textContent=detail; document.querySelector('.status-orb').style.background=error?'#ee7148':'#63ba77'; }
function reprParams(type) { return type === 'surface' ? {surfaceType:'av', opacity:.82, colorScheme:$('color-scheme').value} : {colorScheme:$('color-scheme').value, aspectRatio:type==='cartoon'?4:1.5, radiusScale:type==='ball+stick'?.25:undefined}; }
function drawRepresentation(type = document.querySelector('.segmented .active').dataset.repr) { if (!component) return; if (representation) component.removeRepresentation(representation); representation=component.addRepresentation(type, reprParams(type)); }
async function loadStructure(raw) {
  const request = ++requestNumber;
  const pdb = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(pdb)) { setStatus('Use a four-character PDB ID', 'Examples: 1CRN, 4HHB, 1BNA', true); return; }
  $('viewer-empty').hidden=true; $('pdb-input').value=pdb; $('pdb-badge').textContent=`PDB ${pdb}`; $('viewer-name').textContent=`Loading ${pdb}…`; setStatus(`Loading ${pdb}`, 'Retrieving experimental coordinates…');
  try {
    const response = await fetch(`https://files.rcsb.org/download/${pdb}.pdb`);
    if (!response.ok) throw new Error(`PDB request failed (${response.status})`);
    const blob = await response.blob();
    const loaded = await stage.loadFile(blob, {ext:'pdb', name:pdb, defaultRepresentation:false});
    if (request !== requestNumber) { stage.removeComponent(loaded); return; }
    if (component) stage.removeComponent(component);
    component = loaded; representation = null;
    drawRepresentation(); component.autoView(800);
    const atoms=component.structure.atomCount.toLocaleString(), residues=component.structure.residueStore.count.toLocaleString();
    const label=known[pdb] || component.structure.title || 'Macromolecular structure';
    $('viewer-name').textContent=label; $('atom-readout').textContent=`${atoms} atoms · ${residues} residues`; setStatus(`${pdb} loaded`, `${atoms} atoms across ${residues} residues`);
  } catch (e) { console.error('Structure load failed:', e); if (request !== requestNumber) return; $('viewer-empty').hidden=!!component; setStatus(`Could not load ${pdb}`, 'The PDB ID may be invalid or temporarily unavailable.', true); }
}
async function search(query) {
  query = query.trim(); if (!query) return;
  $('search-results').replaceChildren();
  if (/^[0-9][A-Za-z0-9]{3}$/.test(query)) { loadStructure(query); return; }
  const request = ++requestNumber;
  setStatus('Searching RCSB PDB', `Looking for “${query}”…`);
  try {
    const body = {query:{type:'terminal',service:'full_text',parameters:{value:query}},return_type:'entry',request_options:{paginate:{start:0,rows:8}}};
    const response = await fetch('https://search.rcsb.org/rcsbsearch/v2/query?json='+encodeURIComponent(JSON.stringify(body)));
    if (request !== requestNumber) return;
    if (response.status === 204) { setStatus('No matching structures', 'Try another name or a PDB accession.', true); return; }
    if (!response.ok) throw new Error('Search unavailable');
    const data = await response.json(); if (request !== requestNumber) return;
    const label = document.createElement('p'); label.textContent='Select a PDB entry:'; $('search-results').append(label);
    for (const result of data.result_set || []) { const b=document.createElement('button'); b.type='button'; b.className='result-button'; b.textContent=result.identifier; b.addEventListener('click',()=>{ $('search-results').replaceChildren(); loadStructure(result.identifier); }); $('search-results').append(b); }
    setStatus('Search results ready', 'Choose an accession to load its coordinates.');
  } catch { if (request === requestNumber) setStatus('Search unavailable', 'Check your connection and try again.', true); }
}
$('structure-form').addEventListener('submit', e=>{e.preventDefault();search($('pdb-input').value)});
document.querySelectorAll('.inline-sample').forEach(b=>b.addEventListener('click',()=>loadStructure(b.dataset.pdb)));
document.querySelectorAll('.segmented button').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.segmented .active').classList.remove('active');b.classList.add('active');$('repr-label').textContent=b.textContent;drawRepresentation(b.dataset.repr)}));
$('color-scheme').addEventListener('change',e=>{$('color-label').textContent=e.target.options[e.target.selectedIndex].text;drawRepresentation()});
$('focus-button').addEventListener('click',()=>{if(!component)return;const s=$('selection').value.trim();if(!s){component.autoView(500);return}component.autoView(s,500)});
$('reset-button').addEventListener('click',()=>component?.autoView(500));
$('image-button').addEventListener('click',()=>stage.makeImage({factor:2,antialias:true,transparent:false}).then(blob=>NGL.download(blob,`${$('pdb-input').value}-moleculens.png`)));
window.addEventListener('resize',()=>stage.handleResize(),false); loadStructure('1CRN');
