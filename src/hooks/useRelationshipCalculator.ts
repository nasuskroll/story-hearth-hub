import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

type RelationshipType = 'parent' | 'child' | 'spouse' | 'sibling' | 'cousin' | 'aunt_uncle' | 'niece_nephew' | 'grandparent' | 'grandchild';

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
    siblings: string[];
    cousins: string[];
    auntsUncles: string[];
    niecesNephews: string[];
    grandparents: string[];
    grandchildren: string[];
  };
}

// Build adjacency graph from edges
function buildGraph(edges: FamilyEdge[]): RelationshipGraph {
  const graph: RelationshipGraph = {};

  const ensureNode = (id: string) => {
    if (!graph[id]) {
      graph[id] = { 
        parents: [], 
        children: [], 
        spouses: [], 
        siblings: [],
        cousins: [],
        auntsUncles: [],
        niecesNephews: [],
        grandparents: [],
        grandchildren: [],
      };
    }
  };

  const addBidirectional = (arr1: string[], id1: string, arr2: string[], id2: string) => {
    if (!arr1.includes(id2)) arr1.push(id2);
    if (!arr2.includes(id1)) arr2.push(id1);
  };

  edges.forEach(edge => {
    ensureNode(edge.person_id);
    ensureNode(edge.related_to_id);

    switch (edge.relationship_type) {
      case 'parent':
        // person_id IS A PARENT OF related_to_id
        graph[edge.related_to_id].parents.push(edge.person_id);
        graph[edge.person_id].children.push(edge.related_to_id);
        break;
      case 'child':
        // person_id IS A CHILD OF related_to_id
        graph[edge.person_id].parents.push(edge.related_to_id);
        graph[edge.related_to_id].children.push(edge.person_id);
        break;
      case 'spouse':
        addBidirectional(graph[edge.person_id].spouses, edge.person_id, graph[edge.related_to_id].spouses, edge.related_to_id);
        break;
      case 'sibling':
        addBidirectional(graph[edge.person_id].siblings, edge.person_id, graph[edge.related_to_id].siblings, edge.related_to_id);
        break;
      case 'cousin':
        addBidirectional(graph[edge.person_id].cousins, edge.person_id, graph[edge.related_to_id].cousins, edge.related_to_id);
        break;
      case 'aunt_uncle':
        // person_id IS AN AUNT/UNCLE OF related_to_id
        graph[edge.person_id].niecesNephews.push(edge.related_to_id);
        graph[edge.related_to_id].auntsUncles.push(edge.person_id);
        break;
      case 'niece_nephew':
        // person_id IS A NIECE/NEPHEW OF related_to_id
        graph[edge.person_id].auntsUncles.push(edge.related_to_id);
        graph[edge.related_to_id].niecesNephews.push(edge.person_id);
        break;
      case 'grandparent':
        // person_id IS A GRANDPARENT OF related_to_id
        graph[edge.person_id].grandchildren.push(edge.related_to_id);
        graph[edge.related_to_id].grandparents.push(edge.person_id);
        break;
      case 'grandchild':
        // person_id IS A GRANDCHILD OF related_to_id
        graph[edge.person_id].grandparents.push(edge.related_to_id);
        graph[edge.related_to_id].grandchildren.push(edge.person_id);
        break;
    }
  });

  return graph;
}

// Path step represents one move in the family graph
type PathStep = 'parent' | 'child' | 'spouse' | 'sibling' | 'cousin' | 'aunt_uncle' | 'niece_nephew' | 'grandparent' | 'grandchild';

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

  const checkAndAdd = (ids: string[], step: PathStep, currentPath: PathStep[]) => {
    for (const id of ids) {
      if (id === toId) return [...currentPath, step];
      if (!visited.has(id)) {
        visited.add(id);
        queue.push({ id, path: [...currentPath, step] });
      }
    }
    return null;
  };

  while (queue.length > 0) {
    const current = queue.shift()!;
    const node = graph[current.id];
    if (!node) continue;

    // Check all relationship types - direct relationships first for shortest path
    const checks: [string[], PathStep][] = [
      [node.spouses, 'spouse'],
      [node.siblings, 'sibling'],
      [node.parents, 'parent'],
      [node.children, 'child'],
      [node.cousins, 'cousin'],
      [node.auntsUncles, 'aunt_uncle'],
      [node.niecesNephews, 'niece_nephew'],
      [node.grandparents, 'grandparent'],
      [node.grandchildren, 'grandchild'],
    ];

    for (const [ids, step] of checks) {
      const result = checkAndAdd(ids, step, current.path);
      if (result) return result;
    }
  }

  return null;
}

// Convert path to human-readable relationship label
function pathToLabel(path: PathStep[], isMale?: boolean): string {
  if (!path || path.length === 0) return 'Self';

  const pathStr = path.join('-');

  // Direct extended relationships (single step)
  if (pathStr === 'sibling') return isMale ? 'Brother' : 'Sister';
  if (pathStr === 'cousin') return 'Cousin';
  if (pathStr === 'aunt_uncle') return isMale ? 'Uncle' : 'Aunt';
  if (pathStr === 'niece_nephew') return isMale ? 'Nephew' : 'Niece';
  if (pathStr === 'grandparent') return isMale ? 'Grandfather' : 'Grandmother';
  if (pathStr === 'grandchild') return isMale ? 'Grandson' : 'Granddaughter';

  // Direct relationships
  if (pathStr === 'parent') return isMale ? 'Father' : 'Mother';
  if (pathStr === 'child') return isMale ? 'Son' : 'Daughter';
  if (pathStr === 'spouse') return isMale ? 'Husband' : 'Wife';

  // Grandparents (via path)
  if (pathStr === 'parent-parent') return isMale ? 'Grandfather' : 'Grandmother';
  if (pathStr === 'parent-parent-parent') return isMale ? 'Great-Grandfather' : 'Great-Grandmother';

  // Grandchildren (via path)
  if (pathStr === 'child-child') return isMale ? 'Grandson' : 'Granddaughter';
  if (pathStr === 'child-child-child') return isMale ? 'Great-Grandson' : 'Great-Granddaughter';

  // Siblings (share a parent)
  if (pathStr === 'parent-child') return isMale ? 'Brother' : 'Sister';

  // Aunts/Uncles (parent's sibling)
  if (pathStr === 'parent-parent-child' || pathStr === 'parent-sibling') return isMale ? 'Uncle' : 'Aunt';

  // Cousins (via path)
  if (pathStr === 'parent-parent-child-child' || pathStr === 'parent-sibling-child' || pathStr === 'aunt_uncle-child') return 'Cousin';

  // Niece/Nephew (sibling's child)
  if (pathStr === 'parent-child-child' || pathStr === 'sibling-child') return isMale ? 'Nephew' : 'Niece';

  // In-laws via spouse
  if (pathStr === 'spouse-parent') return isMale ? 'Father-in-Law' : 'Mother-in-Law';
  if (pathStr === 'spouse-parent-child' || pathStr === 'parent-child-spouse' || pathStr === 'spouse-sibling' || pathStr === 'sibling-spouse') {
    return isMale ? 'Brother-in-Law' : 'Sister-in-Law';
  }
  if (pathStr === 'child-spouse') return isMale ? 'Son-in-Law' : 'Daughter-in-Law';

  // Step relationships via spouse
  if (pathStr === 'spouse-child') return isMale ? 'Stepson' : 'Stepdaughter';

  // Fallback: describe the path
  const generations = path.filter(p => p === 'parent' || p === 'grandparent').length - path.filter(p => p === 'child' || p === 'grandchild').length;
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
