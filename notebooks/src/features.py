from functools import partial
from sklearn.feature_selection import mutual_info_regression

SEED = 42
mi_score_func = partial(mutual_info_regression, random_state=SEED)
