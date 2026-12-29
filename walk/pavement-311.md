# Wear and repairs in Walk

[Cambridge Commonwealth Connect](https://data.cambridgema.gov/d/2z9k-mv9g) is the City’s SeeClickFix Open311 service. Checked December 28, 2026. The 2,248 public reports in this snapshot include only Pothole and Sidewalk Defect from January 1, 2025 through November 30, 2026. The City can change statuses and visibility after publication.

The builder projects public report points into EPSG 2249, snaps to the corresponding mapped road or sidewalk at most 18 feet away and retains the latest per surface per nine-foot cell. This leaves 1,372 marks. Only 15 pothole and 38 sidewalk reports were Open or Acknowledged at capture. Closed and archived records use faint filled seams and darker resurfaced areas. Neither a repair nor a defect at a specific point is verified. Appearance, exact placement and scale are illustrative. No photos, descriptions or reporter details are used.

For a new review snapshot, query [the dataset](https://data.cambridgema.gov/resource/2z9k-mv9g.json) using the following SoQL in the `$query` parameter and save the JSON locally.

```sql
select issue_type,ticket_status,lat,lng,ticket_id,ticket_created_date_time
where issue_type in ('Pothole','Sidewalk Defect')
and ticket_created_date_time >= '2025-01-01T00:00:00'
and ticket_created_date_time < '2026-12-01T00:00:00'
order by ticket_created_date_time desc limit 8000
```

Run `python3 walk/pavement-311.py snapshot.json` with pyproj and Shapely 2, then `python3 walk/pavement-grain.py` with Pillow for the original seeded grain atlas. Rebuild with `python3 street_build.py`. Tests pin the reviewed snapshot. Compare `walk.html#point=1124,-3149` with `walk.html?wear=0#point=1124,-3149`. Geometry mode omits this layer.
