/* MolecuLens: browser-only PDB exploration powered by NGL and RCSB PDB. */
const stage = new NGL.Stage('viewer', { backgroundColor: '#0e2925', quality: 'high' });
let component = null, representation = null;
const $ = (id) => document.getElementById(id);
const known = { '1CRN':'Crambin · plant seed protein', '1BNA':'B-DNA dodecamer', '4HHB':'Human deoxyhemoglobin' };
function setStatus(title, detail, error = false) { $('status-title').textContent=title; $('status-detail').textContent=detail; document.querySelector('.status-orb').style.background=error?'#ee7148':'#63ba77'; }
function reprParams(type) { return type === 'surface' ? {surfaceType:'av', opacity:.82, colorScheme:$('color-scheme').value} : {colorScheme:$('color-scheme').value, aspectRatio:type==='cartoon'?4:1.5, radiusScale:type==='ball+stick'?.25:undefined}; }
function drawRepresentation(type = document.querySelector('.segmented .active').dataset.repr) { if (!component) return; if (representation) component.removeRepresentation(representation); representation=component.addRepresentation(type, reprParams(type)); }
async function loadStructure(raw) {
  const pdb = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(pdb)) { setStatus('Use a four-character PDB ID', 'Examples: 1CRN, 4HHB, 1BNA', true); return; }
  $('viewer-empty').hidden=true; $('pdb-input').value=pdb; $('pdb-badge').textContent=`PDB ${pdb}`; $('viewer-name').textContent=`Loading ${pdb}…`; setStatus(`Loading ${pdb}`, 'Retrieving experimental coordinates…');
  try {
    if (component) stage.removeComponent(component);
    component = await stage.loadFile(`https://files.rcsb.org/download/${pdb}.cif`, {defaultRepresentation:false});
    drawRepresentation(); component.autoView(800);
    const atoms=component.structure.atomCount.toLocaleString(), residues=component.structure.residueCount.toLocaleString();
    const label=known[pdb] || component.structure.title || 'Macromolecular structure';
    $('viewer-name').textContent=label; $('atom-readout').textContent=`${atoms} atoms · ${residues} residues`; setStatus(`${pdb} loaded`, `${atoms} atoms across ${residues} residues`);
  } catch (e) { component=null; $('viewer-empty').hidden=false; $('viewer-name').textContent='No structure loaded'; $('atom-readout').textContent=''; setStatus(`Could not load ${pdb}`, 'The PDB ID may be invalid or temporarily unavailable.', true); }
}
$('structure-form').addEventListener('submit', e=>{e.preventDefault();loadStructure($('pdb-input').value)});
document.querySelectorAll('.inline-sample').forEach(b=>b.addEventListener('click',()=>loadStructure(b.dataset.pdb)));
document.querySelectorAll('.segmented button').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.segmented .active').classList.remove('active');b.classList.add('active');$('repr-label').textContent=b.textContent;drawRepresentation(b.dataset.repr)}));
$('color-scheme').addEventListener('change',e=>{$('color-label').textContent=e.target.options[e.target.selectedIndex].text;drawRepresentation()});
$('focus-button').addEventListener('click',()=>{if(!component)return;const s=$('selection').value.trim();if(!s){component.autoView(500);return}component.autoView(s,500)});
$('reset-button').addEventListener('click',()=>component?.autoView(500));
$('image-button').addEventListener('click',()=>stage.makeImage({factor:2,antialias:true,transparent:false}).then(blob=>NGL.download(blob,`${$('pdb-input').value}-moleculens.png`)));
window.addEventListener('resize',()=>stage.handleResize(),false); loadStructure('1CRN');
