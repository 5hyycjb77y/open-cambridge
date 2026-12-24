// Keep a stable, shareable URL per cut. The public default stays at Prospect.
export const routes = [
 ['then','1916','Central Square','1916 reconstruction · Mass Ave at Prospect St','Motorcar'],
 ['now','Today','Central Square','Contemporary reconstruction · Mass Ave at Prospect St','Cars'],
 ['harvard','Kiosk','Harvard Square','Contemporary reconstruction · The restored kiosk'],
 ['tunnel','Tunnel','Eliot Street','Concept · A gallery and performance hall below Harvard Square'],
 ['stata','Stata','MIT Stata Center','Courtyard study · Building 32 at golden hour'],
 ['hampshire','Bike lanes','Hampshire Street','Contemporary reconstruction · Cycling past the shops','Traffic'],
 ['deck','Rail cap','Alewife','Concept · A public park over the tracks from the Quad to the Triangle','Train'],
 ['station','Station','Alewife','Concept · Adding a Fitchburg Line station to the crossing','Train']
].map(([id,label,title,description,traffic])=>({id,label,title,description,traffic}))
export const routeFor=id=>routes.find(r=>r.id===id)||routes[1]
