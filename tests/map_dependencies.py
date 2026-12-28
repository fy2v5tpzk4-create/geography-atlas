"""Check the optional map tool uses the signed upstream imaging fix."""
from importlib.metadata import distribution
import json
from PIL import Image, ImageDraw
import numpy
import shapefile
from scipy.io import netcdf_file

source = json.loads(distribution('Pillow').read_text('direct_url.json'))
assert source['url'] == 'https://github.com/python-pillow/Pillow.git'
assert source['vcs_info']['commit_id'] == 'f1d7ae17507a9131ee5f7599dd045a6ef4d40e08'
canvas = Image.new('L', (2, 2))
ImageDraw.Draw(canvas).polygon([(0, 0), (1, 0), (0, 1)], 1)
assert numpy.asarray(canvas).sum() == 3
print('Optional GIS imports and upstream Pillow fix verified. No dataset regeneration.')
