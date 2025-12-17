import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

type RelationshipType = 'parent' | 'child' | 'spouse';

interface FamilyEdge {
  person_id: string;
  related_to_id: string;
  relationship_type: RelationshipType;
}

interface RelationshipGraph {
  [personId: string]: {
    parents: string[];
    children: string[];
    spouses: string[];
  };
}

// Build adjacency graph from edges
function buildGraph(edges: FamilyEdge[]): RelationshipGraph {
  const graph: RelationshipGraph = {};

  const ensureNode = (id: string) => {
    if (!graph[id]) {
      graph[id] = { parents: [], children: [], spouses: [] };
    }
  };

  edges.forEach(edge => {
    ensureNode(edge.person_id);
    ensureNode(edge.related_to_id);

    if (edge.relationship_type === 'parent') {
      // person_id IS A PARENT OF related_to_id
      // So related_to_id's parents include person_id
      graph[edge.related_to_id].parents.push(edge.person_id);
      graph[edge.person_id].children.push(edge.related_to_id);
    } else if (edge.relationship_type === 'child') {
      // person_id IS A CHILD OF related_to_id
      // So person_id's parents include related_to_id
      graph[edge.person_id].parents.push(edge.related_to_id);
      graph[edge.related_to_id].children.push(edge.person_id);
    } else if (edge.relationship_type === 'spouse') {
      // Spouse is bidirectional
      if (!graph[edge.person_id].spouses.includes(edge.related_to_id)) {
        graph[edge.person_id].spouses.push(edge.related_to_id);
      }
      if (!graph[edge.related_to_id].spouses.includes(edge.person_id)) {
        graph[edge.related_to_id].spouses.push(edge.person_id);
      }
    }
  });

  return graph;
}

// Path step represents one move in the family graph
type PathStep = 'parent' | 'child' | 'spouse';

// Find shortest path between two people using BFS
function findPath(
  graph: RelationshipGraph,
  fromId: string,
  toId: string
): PathStep[] | null {
  if (fromId === toId) return [];
  if (!graph[fromId] || !graph[toId]) return null;

  const queue: { id: string; path: PathStep[] }[] = [{ id: fromId, path: [] }];
  const visited = new Set<string>([fromId]);

  while (queue.length > 0) {
    const current = queue.shift()!;

    // Check parents
    for (const parentId of graph[current.id]?.parents || []) {
      if (parentId === toId) return [...current.path, 'parent'];
      if (!visited.has(parentId)) {
        visited.add(parentId);
        queue.push({ id: parentId, path: [...current.path, 'parent'] });
      }
    }

    // Check children
    for (const childId of graph[current.id]?.children || []) {
      if (childId === toId) return [...current.path, 'child'];
      if (!visited.has(childId)) {
        visited.add(childId);
        queue.push({ id: childId, path: [...current.path, 'child'] });
      }
    }

    // Check spouses
    for (const spouseId of graph[current.id]?.spouses || []) {
      if (spouseId === toId) return [...current.path, 'spouse'];
      if (!visited.has(spouseId)) {
        visited.add(spouseId);
        queue.push({ id: spouseId, path: [...current.path, 'spouse'] });
      }
    }
  }

  return null;
}

// Convert path to human-readable relationship label
function pathToLabel(path: PathStep[], isMale?: boolean): string {
  if (!path || path.length === 0) return 'Self';

  const pathStr = path.join('-');

  // Direct relationships
  if (pathStr === 'parent') return isMale ? 'Father' : 'Mother';
  if (pathStr === 'child') return isMale ? 'Son' : 'Daughter';
  if (pathStr === 'spouse') return isMale ? 'Husband' : 'Wife';

  // Grandparents
  if (pathStr === 'parent-parent') return isMale ? 'Grandfather' : 'Grandmother';
  if (pathStr === 'parent-parent-parent') return isMale ? 'Great-Grandfather' : 'Great-Grandmother';

  // Grandchildren
  if (pathStr === 'child-child') return isMale ? 'Grandson' : 'Granddaughter';
  if (pathStr === 'child-child-child') return isMale ? 'Great-Grandson' : 'Great-Granddaughter';

  // Siblings (share a parent)
  if (pathStr === 'parent-child') return isMale ? 'Brother' : 'Sister';

  // Aunts/Uncles (parent's sibling)
  if (pathStr === 'parent-parent-child') return isMale ? 'Uncle' : 'Aunt';

  // Cousins
  if (pathStr === 'parent-parent-child-child') return 'Cousin';

  // Niece/Nephew (sibling's child)
  if (pathStr === 'parent-child-child') return isMale ? 'Nephew' : 'Niece';

  // In-laws via spouse
  if (pathStr === 'spouse-parent') return isMale ? 'Father-in-Law' : 'Mother-in-Law';
  if (pathStr === 'spouse-parent-child' || pathStr === 'parent-child-spouse') {
    return isMale ? 'Brother-in-Law' : 'Sister-in-Law';
  }
  if (pathStr === 'child-spouse') return isMale ? 'Son-in-Law' : 'Daughter-in-Law';

  // Step relationships via spouse
  if (pathStr === 'spouse-child') return isMale ? 'Stepson' : 'Stepdaughter';

  // Fallback: describe the path
  const generations = path.filter(p => p === 'parent').length - path.filter(p => p === 'child').length;
  if (generations > 0) return 'Ancestor';
  if (generations < 0) return 'Descendant';

  return 'Relative';
}

export function useRelationshipCalculator() {
  const [graph, setGraph] = useState<RelationshipGraph>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRelationships = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('family_relationships')
        .select('person_id, related_to_id, relationship_type');

      if (error) throw error;

      const edges = (data || []) as FamilyEdge[];
      setGraph(buildGraph(edges));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load relationships'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRelationships();
  }, []);

  // Get relationship label from viewer to target
  const getRelationship = (
    viewerId: string,
    targetId: string,
    targetIsMale?: boolean
  ): string => {
    if (viewerId === targetId) return 'You';

    const path = findPath(graph, viewerId, targetId);
    if (!path) return 'Family Member';

    return pathToLabel(path, targetIsMale);
  };

  // Get all relationships for a viewer
  const getAllRelationships = (
    viewerId: string,
    profiles: { id: string; name: string; isMale?: boolean }[]
  ): { id: string; name: string; relationship: string }[] => {
    return profiles.map(profile => ({
      id: profile.id,
      name: profile.name,
      relationship: getRelationship(viewerId, profile.id, profile.isMale),
    }));
  };

  return {
    graph,
    isLoading,
    error,
    getRelationship,
    getAllRelationships,
    hasRelationships: Object.keys(graph).length > 0,
    refetch: fetchRelationships,
  };
}
