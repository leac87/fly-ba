"""Read only public place name, category and location columns inside the city."""
from geo import *
import duckdb
release='2026-11-18.0'
def main():
    url=f's3://overturemaps-us-west-2/release/{release}/theme=places/type=place/*'
    duckdb.sql("LOAD httpfs;SET s3_region='us-west-2'; SET threads=6;SET enable_progress_bar=false; SET memory_limit='1200MB'")
    result=duckdb.sql(f"""SELECT bbox.xmin, bbox.ymin, names."primary", basic_category, taxonomy."primary",
      addresses[1].freeform, confidence, operating_status, sources[1].license
      FROM read_parquet('{url}')
      WHERE bbox.xmin BETWEEN -58.535 AND -58.330 AND bbox.ymin BETWEEN -34.712 AND -34.523
      AND operating_status IS DISTINCT FROM 'permanently_closed' AND names."primary" IS NOT NULL
      AND confidence>=0.65""").fetchall()
    city=sh.union_all([p for name,p in districts()])
    sh.prepare(city)
    points=[]
    for lon,lat,*info in result:
        x,z=project(lon,lat)
        if sh.intersects_xy(city,x,z):
            points.append([round(x),round(z),*info])
    print('Overture',release,len(points))
    packed(cache/'overture.bin',points)
if __name__=='__main__':main()

