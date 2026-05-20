import cv2
import numpy as np

def read_image(contents):

    np_arr = np.frombuffer(
        contents,
        np.uint8
    )

    img = cv2.imdecode(
        np_arr,
        cv2.IMREAD_COLOR
    )

    return img