/** Report only the current review; archived revision reviews remain history. */
export function currentReviewMetrics(rows, submissions) {
  const reviews = rows.map(task => submissions[task.id]?.review).filter(Boolean);
  return {
    reviewed: reviews.length,
    averagePercentage: reviews.length ? Math.round(reviews.reduce((total, review) => total + review.score / review.max, 0) / reviews.length * 100) : null,
  };
}
