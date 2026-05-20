from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def compare_faces(
    source_embedding,
    target_embeddings,
    threshold=0.5
):

    source = np.array(
        source_embedding
    ).reshape(1, -1)

    matches = []

    for item in target_embeddings:

        target = np.array(
            item["embedding"]
        ).reshape(1, -1)

        similarity = cosine_similarity(
            source,
            target
        )[0][0]

        if similarity >= threshold:

            matches.append({
                "photoId": item["photoId"],
                "similarity": float(similarity)
            })

    matches.sort(
        key=lambda x: x["similarity"],
        reverse=True
    )

    return matches