import { useMemo, useRef, useLayoutEffect } from "react";
import { motion } from "framer-motion";
import { FamilyTreeNode } from "./FamilyTreeNode";
import { Heart } from "lucide-react";

interface Profile {
  id: string;
  name: string;
  relationship: string;
  avatar_url: string | null;
  gender: string | null;
}

interface RelationshipGraph {
  [personId: string]: {
    parents: string[];
    children: string[];
    spouses: string[];
  };
}

interface FamilyTreeProps {
  profiles: Profile[];
  graph: RelationshipGraph;
  currentUserId: string | null;
  getDisplayRelationship: (member: Profile) => string;
}

interface TreeNode {
  profile: Profile;
  spouse?: Profile;
  children: TreeNode[];
  generation: number;
}

interface Position {
  x: number;
  y: number;
}

// Build a tree structure from the graph
function buildTreeStructure(
  profiles: Profile[],
  graph: RelationshipGraph
): { roots: TreeNode[]; orphans: Profile[] } {
  const profileMap = new Map(profiles.map(p => [p.id, p]));
  const visited = new Set<string>();
  const roots: TreeNode[] = [];
  const orphans: Profile[] = [];

  // Find root nodes (people with no parents in the system)
  const findRoots = (): string[] => {
    const rootIds: string[] = [];
    for (const profile of profiles) {
      const node = graph[profile.id];
      if (!node || node.parents.length === 0) {
        // Check if this person isn't someone's spouse who has parents
        const isOnlySpouse = profiles.some(p => {
          const pNode = graph[p.id];
          return pNode?.spouses.includes(profile.id) && pNode.parents.length > 0;
        });
        if (!isOnlySpouse) {
          rootIds.push(profile.id);
        }
      }
    }
    return rootIds;
  };

  // Recursively build tree from a person
  const buildNode = (personId: string, generation: number): TreeNode | null => {
    if (visited.has(personId)) return null;
    
    const profile = profileMap.get(personId);
    if (!profile) return null;

    visited.add(personId);

    const personGraph = graph[personId];
    let spouse: Profile | undefined;

    // Get spouse (and mark as visited)
    if (personGraph?.spouses.length > 0) {
      const spouseId = personGraph.spouses[0];
      if (!visited.has(spouseId)) {
        spouse = profileMap.get(spouseId);
        if (spouse) visited.add(spouseId);
      }
    }

    // Get children
    const childIds = new Set<string>();
    if (personGraph?.children) {
      personGraph.children.forEach(id => childIds.add(id));
    }
    // Also get spouse's children
    if (spouse && graph[spouse.id]?.children) {
      graph[spouse.id].children.forEach(id => childIds.add(id));
    }

    const children: TreeNode[] = [];
    for (const childId of childIds) {
      const childNode = buildNode(childId, generation + 1);
      if (childNode) children.push(childNode);
    }

    return {
      profile,
      spouse,
      children,
      generation,
    };
  };

  // Build from roots
  const rootIds = findRoots();
  for (const rootId of rootIds) {
    const node = buildNode(rootId, 0);
    if (node) roots.push(node);
  }

  // Find orphans (people not connected to the tree)
  for (const profile of profiles) {
    if (!visited.has(profile.id)) {
      orphans.push(profile);
    }
  }

  return { roots, orphans };
}

// Calculate positions for each node
function calculatePositions(
  roots: TreeNode[],
  nodeWidth: number,
  nodeHeight: number,
  horizontalGap: number,
  verticalGap: number
): Map<string, Position> {
  const positions = new Map<string, Position>();
  let currentX = 0;

  const calculateSubtree = (node: TreeNode, startX: number): number => {
    const coupleWidth = node.spouse ? nodeWidth * 2 + 40 : nodeWidth;
    
    if (node.children.length === 0) {
      // Leaf node
      const x = startX;
      const y = node.generation * (nodeHeight + verticalGap);
      
      positions.set(node.profile.id, { x: x + (node.spouse ? 0 : coupleWidth / 2 - nodeWidth / 2), y });
      if (node.spouse) {
        positions.set(node.spouse.id, { x: x + nodeWidth + 40, y });
      }
      
      return coupleWidth;
    }

    // Calculate children positions first
    let childX = startX;
    let totalChildWidth = 0;
    for (const child of node.children) {
      const childWidth = calculateSubtree(child, childX);
      childX += childWidth + horizontalGap;
      totalChildWidth += childWidth;
    }
    totalChildWidth += (node.children.length - 1) * horizontalGap;

    // Center parent(s) above children
    const parentX = startX + (totalChildWidth - coupleWidth) / 2;
    const y = node.generation * (nodeHeight + verticalGap);

    positions.set(node.profile.id, { x: parentX + (node.spouse ? 0 : coupleWidth / 2 - nodeWidth / 2), y });
    if (node.spouse) {
      positions.set(node.spouse.id, { x: parentX + nodeWidth + 40, y });
    }

    return Math.max(totalChildWidth, coupleWidth);
  };

  for (const root of roots) {
    const width = calculateSubtree(root, currentX);
    currentX += width + horizontalGap * 2;
  }

  return positions;
}

export function FamilyTree({
  profiles,
  graph,
  currentUserId,
  getDisplayRelationship,
}: FamilyTreeProps) {
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAutoCenteredRef = useRef(false);
  
  const nodeWidth = 100;
  const nodeHeight = 100;
  const horizontalGap = 40;
  const verticalGap = 80;
  const leftPadding = 40;

  const { roots, orphans } = useMemo(
    () => buildTreeStructure(profiles, graph),
    [profiles, graph]
  );

  const positions = useMemo(
    () => calculatePositions(roots, nodeWidth, nodeHeight, horizontalGap, verticalGap),
    [roots]
  );

  const dimensions = useMemo(() => {
    if (positions.size === 0) return { width: 0, height: 0 };

    let maxX = 0;
    let maxY = 0;
    positions.forEach((pos) => {
      maxX = Math.max(maxX, pos.x + nodeWidth);
      maxY = Math.max(maxY, pos.y + nodeHeight);
    });

    return {
      width: maxX + leftPadding * 2,
      height: maxY + 40,
    };
  }, [positions, nodeWidth, nodeHeight, leftPadding]);

  useLayoutEffect(() => {
    hasAutoCenteredRef.current = false;
  }, [positions]);

  // Auto-center scroll when the tree overflows horizontally
  useLayoutEffect(() => {
    const viewport = scrollViewportRef.current;
    if (!viewport) return;
    if (hasAutoCenteredRef.current) return;
    if (dimensions.width === 0) return;

    if (viewport.scrollWidth > viewport.clientWidth) {
      viewport.scrollLeft = Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2);
    }

    hasAutoCenteredRef.current = true;
  }, [dimensions.width]);

  // Generate connection lines
  const generateConnections = (node: TreeNode): JSX.Element[] => {
    const lines: JSX.Element[] = [];
    const parentPos = positions.get(node.profile.id);
    const spousePos = node.spouse ? positions.get(node.spouse.id) : null;

    if (!parentPos) return lines;

    // Spouse connection
    if (spousePos) {
      const midY = parentPos.y + nodeHeight / 2;
      lines.push(
        <g key={`spouse-${node.profile.id}`}>
          <motion.line
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: node.generation * 0.2 }}
            x1={parentPos.x + nodeWidth + leftPadding}
            y1={midY}
            x2={spousePos.x + leftPadding}
            y2={midY}
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            strokeOpacity="0.5"
          />
          {/* Heart icon in the middle */}
          <foreignObject
            x={(parentPos.x + nodeWidth + spousePos.x) / 2 + leftPadding - 8}
            y={midY - 8}
            width="16"
            height="16"
          >
            <Heart className="w-4 h-4 text-primary fill-primary/30" />
          </foreignObject>
        </g>
      );
    }

    // Parent-child connections
    if (node.children.length > 0) {
      const parentCenterX = spousePos 
        ? (parentPos.x + nodeWidth + spousePos.x) / 2 + leftPadding
        : parentPos.x + nodeWidth / 2 + leftPadding;
      const parentBottomY = parentPos.y + nodeHeight;
      const childTopY = parentPos.y + nodeHeight + verticalGap;
      const midY = (parentBottomY + childTopY) / 2;

      // Vertical line down from parents
      lines.push(
        <motion.line
          key={`down-${node.profile.id}`}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, delay: node.generation * 0.2 + 0.1 }}
          x1={parentCenterX}
          y1={parentBottomY}
          x2={parentCenterX}
          y2={midY}
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          strokeOpacity="0.3"
        />
      );

      // Horizontal line connecting all children
      if (node.children.length > 1) {
        const firstChildPos = positions.get(node.children[0].profile.id);
        const lastChildPos = positions.get(node.children[node.children.length - 1].profile.id);
        
        if (firstChildPos && lastChildPos) {
          const leftX = Math.min(firstChildPos.x, lastChildPos.x) + nodeWidth / 2 + leftPadding;
          const rightX = Math.max(firstChildPos.x, lastChildPos.x) + nodeWidth / 2 + leftPadding;
          
          lines.push(
            <motion.line
              key={`horizontal-${node.profile.id}`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3, delay: node.generation * 0.2 + 0.2 }}
              x1={leftX}
              y1={midY}
              x2={rightX}
              y2={midY}
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeOpacity="0.3"
            />
          );
        }
      }

      // Lines to each child
      for (const child of node.children) {
        const childPos = positions.get(child.profile.id);
        if (childPos) {
          const childCenterX = childPos.x + nodeWidth / 2 + leftPadding;
          lines.push(
            <motion.line
              key={`to-child-${child.profile.id}`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3, delay: node.generation * 0.2 + 0.3 }}
              x1={childCenterX}
              y1={midY}
              x2={childCenterX}
              y2={childTopY}
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeOpacity="0.3"
            />
          );
          
          // Recurse for child's connections
          lines.push(...generateConnections(child));
        }
      }
    }

    return lines;
  };

  const allConnections = roots.flatMap(root => generateConnections(root));

  // Render nodes at their positions
  const renderNodes = () => {
    const nodes: JSX.Element[] = [];
    let nodeIndex = 0;

    const renderTreeNode = (treeNode: TreeNode) => {
      const pos = positions.get(treeNode.profile.id);
      if (pos) {
        nodes.push(
          <div
            key={treeNode.profile.id}
            className="absolute"
            style={{ left: pos.x + leftPadding, top: pos.y, width: nodeWidth }}
          >
            <FamilyTreeNode
              id={treeNode.profile.id}
              name={treeNode.profile.name}
              relationship={getDisplayRelationship(treeNode.profile)}
              gender={treeNode.profile.gender}
              isCurrentUser={treeNode.profile.id === currentUserId}
              index={nodeIndex++}
              generation={treeNode.generation}
            />
          </div>
        );
      }

      if (treeNode.spouse) {
        const spousePos = positions.get(treeNode.spouse.id);
        if (spousePos) {
          nodes.push(
            <div
              key={treeNode.spouse.id}
              className="absolute"
              style={{ left: spousePos.x + leftPadding, top: spousePos.y, width: nodeWidth }}
            >
              <FamilyTreeNode
                id={treeNode.spouse.id}
                name={treeNode.spouse.name}
                relationship={getDisplayRelationship(treeNode.spouse)}
                gender={treeNode.spouse.gender}
                isCurrentUser={treeNode.spouse.id === currentUserId}
                index={nodeIndex++}
                generation={treeNode.generation}
              />
            </div>
          );
        }
      }

      treeNode.children.forEach(child => renderTreeNode(child));
    };

    roots.forEach(root => renderTreeNode(root));

    return nodes;
  };

  if (profiles.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No family members to display
      </div>
    );
  }

  if (Object.keys(graph).length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          No relationships defined yet. Add relationships to see the family tree.
        </p>
      </div>
    );
  }

  return (
    <div ref={scrollViewportRef} className="w-full overflow-x-auto pb-4 text-center">
      <div 
        ref={containerRef}
        className="relative inline-block text-left"
        style={{ 
          width: dimensions.width || 300, 
          height: dimensions.height || 200,
        }}
      >
        {/* SVG for connections */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={dimensions.width}
          height={dimensions.height}
        >
          {allConnections}
        </svg>

        {/* Nodes */}
        {renderNodes()}
      </div>

      {/* Orphans section */}
      {orphans.length > 0 && (
        <div className="mt-8 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4 text-center">
            Not yet connected to the tree:
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            {orphans.map((orphan, index) => (
              <FamilyTreeNode
                key={orphan.id}
                id={orphan.id}
                name={orphan.name}
                relationship={getDisplayRelationship(orphan)}
                gender={orphan.gender}
                isCurrentUser={orphan.id === currentUserId}
                index={index}
                generation={0}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
