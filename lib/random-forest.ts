// Pure TypeScript Random Forest Implementation
// No external dependencies needed

interface DataPoint {
  features: number[]
  label: string
}

interface TreeNode {
  featureIndex?: number
  threshold?: number
  left?: TreeNode
  right?: TreeNode
  label?: string
}

// Gini impurity calculation
function giniImpurity(labels: string[]): number {
  if (labels.length === 0) return 0
  const counts: Record<string, number> = {}
  for (const label of labels) {
    counts[label] = (counts[label] || 0) + 1
  }
  let impurity = 1
  for (const count of Object.values(counts)) {
    const p = count / labels.length
    impurity -= p * p
  }
  return impurity
}

// Find the best split for a dataset
function findBestSplit(
  data: DataPoint[],
  featureIndices: number[]
): { featureIndex: number; threshold: number; leftData: DataPoint[]; rightData: DataPoint[] } | null {
  let bestGain = -Infinity
  let bestSplit: {
    featureIndex: number
    threshold: number
    leftData: DataPoint[]
    rightData: DataPoint[]
  } | null = null

  const parentLabels = data.map((d) => d.label)
  const parentGini = giniImpurity(parentLabels)

  for (const fi of featureIndices) {
    // Get unique sorted values for this feature
    const values = [...new Set(data.map((d) => d.features[fi]))].sort((a, b) => a - b)

    // Try midpoints between consecutive values
    for (let i = 0; i < values.length - 1; i++) {
      const threshold = (values[i] + values[i + 1]) / 2

      const leftData = data.filter((d) => d.features[fi] <= threshold)
      const rightData = data.filter((d) => d.features[fi] > threshold)

      if (leftData.length === 0 || rightData.length === 0) continue

      const leftGini = giniImpurity(leftData.map((d) => d.label))
      const rightGini = giniImpurity(rightData.map((d) => d.label))

      const weightedGini =
        (leftData.length / data.length) * leftGini +
        (rightData.length / data.length) * rightGini

      const gain = parentGini - weightedGini

      if (gain > bestGain) {
        bestGain = gain
        bestSplit = { featureIndex: fi, threshold, leftData, rightData }
      }
    }
  }

  return bestSplit
}

// Get majority label
function majorityLabel(data: DataPoint[]): string {
  const counts: Record<string, number> = {}
  for (const d of data) {
    counts[d.label] = (counts[d.label] || 0) + 1
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
}

// Build a single decision tree
function buildTree(
  data: DataPoint[],
  maxDepth: number,
  minSamples: number,
  numFeaturesToConsider: number,
  depth: number = 0
): TreeNode {
  // Stop conditions
  const uniqueLabels = [...new Set(data.map((d) => d.label))]
  if (uniqueLabels.length === 1) {
    return { label: uniqueLabels[0] }
  }
  if (data.length < minSamples || depth >= maxDepth) {
    return { label: majorityLabel(data) }
  }

  // Random feature selection (key part of Random Forest)
  const totalFeatures = data[0].features.length
  const allIndices = Array.from({ length: totalFeatures }, (_, i) => i)
  const shuffled = allIndices.sort(() => Math.random() - 0.5)
  const selectedFeatures = shuffled.slice(0, Math.min(numFeaturesToConsider, totalFeatures))

  const split = findBestSplit(data, selectedFeatures)

  if (!split) {
    return { label: majorityLabel(data) }
  }

  return {
    featureIndex: split.featureIndex,
    threshold: split.threshold,
    left: buildTree(split.leftData, maxDepth, minSamples, numFeaturesToConsider, depth + 1),
    right: buildTree(split.rightData, maxDepth, minSamples, numFeaturesToConsider, depth + 1),
  }
}

// Predict with a single tree
function predictTree(tree: TreeNode, features: number[]): string {
  if (tree.label !== undefined) {
    return tree.label
  }
  if (features[tree.featureIndex!] <= tree.threshold!) {
    return predictTree(tree.left!, features)
  }
  return predictTree(tree.right!, features)
}

// Bootstrap sampling (sampling with replacement)
function bootstrapSample(data: DataPoint[]): DataPoint[] {
  const sample: DataPoint[] = []
  for (let i = 0; i < data.length; i++) {
    const idx = Math.floor(Math.random() * data.length)
    sample.push(data[idx])
  }
  return sample
}

// Random Forest class
export class RandomForest {
  private trees: TreeNode[] = []
  private numTrees: number
  private maxDepth: number
  private minSamples: number
  private numFeaturesToConsider: number

  constructor(
    numTrees: number = 100,
    maxDepth: number = 15,
    minSamples: number = 2,
    numFeaturesToConsider: number = 5
  ) {
    this.numTrees = numTrees
    this.maxDepth = maxDepth
    this.minSamples = minSamples
    this.numFeaturesToConsider = numFeaturesToConsider
  }

  train(data: DataPoint[]): void {
    this.trees = []
    for (let i = 0; i < this.numTrees; i++) {
      const sample = bootstrapSample(data)
      const tree = buildTree(sample, this.maxDepth, this.minSamples, this.numFeaturesToConsider, 0)
      this.trees.push(tree)
    }
  }

  predict(features: number[]): { label: string; confidence: number; votes: Record<string, number> } {
    const votes: Record<string, number> = {}

    for (const tree of this.trees) {
      const prediction = predictTree(tree, features)
      votes[prediction] = (votes[prediction] || 0) + 1
    }

    const sortedVotes = Object.entries(votes).sort((a, b) => b[1] - a[1])
    const totalVotes = this.trees.length

    return {
      label: sortedVotes[0][0],
      confidence: Math.round((sortedVotes[0][1] / totalVotes) * 100),
      votes: Object.fromEntries(
        sortedVotes.map(([label, count]) => [label, Math.round((count / totalVotes) * 100)])
      ),
    }
  }

  // Get accuracy on test data
  evaluate(testData: DataPoint[]): number {
    let correct = 0
    for (const point of testData) {
      const prediction = this.predict(point.features)
      if (prediction.label === point.label) {
        correct++
      }
    }
    return Math.round((correct / testData.length) * 100)
  }
}

export type { DataPoint }
