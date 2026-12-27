// Public exterior references for the Walk card. Nothing here is downloaded
// by the renderer. An entry address comes from a City BUILDING address
// point on this footprint and can differ from the primary parcel label.
const city = "https://www.cambridgema.gov";
const branch = city + "/departments/cambridgepubliclibrary/locations/";
const property = (id) => ["City property record", city + "/propertydatabase/" + id];

export const sources = {
  5636: [
    "City Hall Annex · HKT Architects",
    "https://www.hktarchitects.com/m-cambridge-city-hall-annex",
    "344 Broadway",
  ],
  5885: ["O’Connell Branch · Cambridge Public Library", branch + "oconnellbranch"],
  8517: ["Collins Branch · Cambridge Public Library", branch + "collinsbranch", "64 Aberdeen Ave"],
  9581: ["Station Nine · Cambridge Fire Department", city + "/cfd/aboutus/firehousesandapparatus/lexingtonavenue"],
  15870: property(6727),
  18016: [
    "School exterior · Perkins Eastman",
    "https://perkinseastman.com/projects/tobin-montessori-and-darby-vassall-upper-schools-complex/",
  ],
};
