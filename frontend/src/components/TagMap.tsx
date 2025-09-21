'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { useSEOStore } from '@/lib/store';
import { SEOAnalysisResult } from '@/lib/api';

interface TagNode {
  id: string;
  name: string;
  type: 'root' | 'category' | 'tag';
  category: string;
  value?: string;
  status: 'good' | 'warning' | 'error' | 'missing';
  score?: number;
  children?: TagNode[];
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

interface TagLink {
  source: TagNode;
  target: TagNode;
}

export default function TagMap() {
  const { currentAnalysis } = useSEOStore();
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<TagNode | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });

  // Transform analysis data into hierarchical structure
  const transformToHierarchy = (analysis: SEOAnalysisResult): TagNode => {
    const { tags, breakdown, issues } = analysis;
    
    // Helper function to determine tag status
    const getTagStatus = (category: string, value: string): 'good' | 'warning' | 'error' | 'missing' => {
      if (!value) return 'missing';
      
      const categoryIssues = issues.filter(issue => issue.category === category);
      if (categoryIssues.some(issue => issue.type === 'error')) return 'error';
      if (categoryIssues.some(issue => issue.type === 'warning')) return 'warning';
      return 'good';
    };

    const root: TagNode = {
      id: 'root',
      name: 'SEO Tags',
      type: 'root',
      category: 'root',
      status: 'good',
      score: analysis.score,
      children: [
        // Basic SEO Category
        {
          id: 'basic',
          name: 'Basic SEO',
          type: 'category',
          category: 'basic',
          status: breakdown.title >= 80 && breakdown.description >= 80 ? 'good' : breakdown.title >= 60 || breakdown.description >= 60 ? 'warning' : 'error',
          score: Math.round((breakdown.title + breakdown.description) / 2),
          children: [
            {
              id: 'title',
              name: 'Title',
              type: 'tag',
              category: 'title',
              value: tags.title,
              status: getTagStatus('title', tags.title),
              score: breakdown.title
            },
            {
              id: 'description',
              name: 'Meta Description',
              type: 'tag',
              category: 'description',
              value: tags.description,
              status: getTagStatus('description', tags.description),
              score: breakdown.description
            },
            {
              id: 'keywords',
              name: 'Keywords',
              type: 'tag',
              category: 'keywords',
              value: tags.keywords,
              status: getTagStatus('keywords', tags.keywords)
            }
          ]
        },
        // Social Media Category
        {
          id: 'social',
          name: 'Social Media',
          type: 'category',
          category: 'social',
          status: breakdown.social >= 80 ? 'good' : breakdown.social >= 60 ? 'warning' : 'error',
          score: breakdown.social,
          children: [
            {
              id: 'og-title',
              name: 'OG Title',
              type: 'tag',
              category: 'social',
              value: tags.ogTitle,
              status: getTagStatus('social', tags.ogTitle)
            },
            {
              id: 'og-description',
              name: 'OG Description',
              type: 'tag',
              category: 'social',
              value: tags.ogDescription,
              status: getTagStatus('social', tags.ogDescription)
            },
            {
              id: 'og-image',
              name: 'OG Image',
              type: 'tag',
              category: 'social',
              value: tags.ogImage,
              status: getTagStatus('social', tags.ogImage)
            },
            {
              id: 'twitter-card',
              name: 'Twitter Card',
              type: 'tag',
              category: 'social',
              value: tags.twitterCard,
              status: getTagStatus('social', tags.twitterCard)
            }
          ]
        },
        // Technical SEO Category
        {
          id: 'technical',
          name: 'Technical SEO',
          type: 'category',
          category: 'technical',
          status: breakdown.canonical >= 80 && breakdown.accessibility >= 80 ? 'good' : breakdown.canonical >= 60 || breakdown.accessibility >= 60 ? 'warning' : 'error',
          score: Math.round((breakdown.canonical + breakdown.accessibility) / 2),
          children: [
            {
              id: 'canonical',
              name: 'Canonical URL',
              type: 'tag',
              category: 'canonical',
              value: tags.canonical,
              status: getTagStatus('canonical', tags.canonical),
              score: breakdown.canonical
            },
            {
              id: 'robots',
              name: 'Robots',
              type: 'tag',
              category: 'robots',
              value: tags.robots,
              status: getTagStatus('robots', tags.robots)
            },
            {
              id: 'language',
              name: 'Language',
              type: 'tag',
              category: 'accessibility',
              value: tags.lang,
              status: getTagStatus('accessibility', tags.lang)
            },
            {
              id: 'h1-tags',
              name: 'H1 Tags',
              type: 'tag',
              category: 'accessibility',
              value: tags.h1.join(', '),
              status: getTagStatus('accessibility', tags.h1.join(', '))
            }
          ]
        }
      ]
    };

    return root;
  };

  useEffect(() => {
    if (!currentAnalysis || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    // Get the container dimensions for responsive sizing
    const container = svgRef.current.parentElement;
    const containerWidth = container?.offsetWidth || 900;
    
    // Calculate responsive dimensions with more space
    const width = Math.min(containerWidth - 32, 900); // Increased max width
    const height = Math.max(500, Math.min(width * 0.8, 700)); // Increased height for more space
    const centerX = width / 2;
    const centerY = height / 2;

    // Set up SVG dimensions with viewBox for scaling
    svg
      .attr('width', '100%')
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet');

    // Create main canvas group for pan/zoom
    const canvas = svg.append('g')
      .attr('class', 'canvas-group');
      
    // Define arrow markers for links
    const defs = svg.append('defs');
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-5 -5 10 10')
      .attr('refX', 0)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0,-3 L 5 ,0 L 0,3')
      .attr('fill', '#94a3b8')
      .attr('stroke', 'none');

    // Set up zoom behavior
    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4]) // Allow zoom from 10% to 400%
      .on('zoom', (event) => {
        const { x, y, k } = event.transform;
        canvas.attr('transform', `translate(${x},${y}) scale(${k})`);
        setTransform({ x, y, k });
      });

    // Store zoom behavior reference for button controls
    (svg.node() as any).__zoomBehavior = zoomBehavior;

    // Add background rectangle for better pan interaction
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'transparent')
      .style('cursor', 'grab')
      .style('cursor', '-webkit-grab');

    // Apply zoom behavior to SVG
    svg.call(zoomBehavior);

    // Update cursor during pan
    svg.on('mousedown.cursor', function() {
      d3.select(this).style('cursor', 'grabbing').style('cursor', '-webkit-grabbing');
    });
    svg.on('mouseup.cursor', function() {
      d3.select(this).style('cursor', 'grab').style('cursor', '-webkit-grab');
    });

    // Add zoom reset functionality (double-click to reset)
    svg.on('dblclick.zoom', () => {
      svg.transition()
        .duration(750)
        .call(zoomBehavior.transform, d3.zoomIdentity);
    });

    // Create hierarchy data
    const hierarchyData = transformToHierarchy(currentAnalysis);
    
    // Flatten hierarchy to get all nodes
    const flattenNodes = (node: TagNode, parent?: TagNode): TagNode[] => {
      const nodes = [node];
      if (node.children) {
        node.children.forEach(child => {
          nodes.push(...flattenNodes(child, node));
        });
      }
      return nodes;
    };

    const nodes = flattenNodes(hierarchyData);
    
    // Create links between parent and children
    const links: TagLink[] = [];
    const addLinks = (node: TagNode) => {
      if (node.children) {
        node.children.forEach(child => {
          links.push({ source: node, target: child });
          addLinks(child);
        });
      }
    };
    addLinks(hierarchyData);

    // Color mapping for node status - improved contrast
    const colorMap = {
      good: '#059669',    // darker green for better contrast
      warning: '#d97706', // darker amber for better contrast
      error: '#dc2626',   // darker red for better contrast
      missing: '#4b5563'  // darker gray for better contrast
    };

    // Size mapping for node types - increased for better interaction
    const sizeMap = {
      root: 25,
      category: 20,
      tag: 15
    };

    // Create force simulation with improved spacing parameters
    const linkDistance = Math.max(80, width * 0.15); // Increased link distance for more space
    const chargeStrength = Math.max(-400, -width * 0.6); // Stronger repulsion for better spacing
    const collisionRadius = (d: TagNode) => sizeMap[d.type] + 25; // Much larger collision radius
    
    const simulation = d3.forceSimulation<TagNode>(nodes)
      .force('link', d3.forceLink<TagNode, TagLink>(links).id(d => d.id).distance(linkDistance))
      .force('charge', d3.forceManyBody().strength(chargeStrength))
      .force('center', d3.forceCenter(centerX, centerY))
      .force('collision', d3.forceCollide().radius(collisionRadius))
      .force('x', d3.forceX(centerX).strength(0.1)) // Gentle centering force
      .force('y', d3.forceY(centerY).strength(0.1)); // Gentle centering force

    // Create links
    const link = canvas.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-opacity', 0.8)
      .attr('stroke-width', 1.5)
      .attr('stroke-linecap', 'round');

    // Create nodes
    const node = canvas.append('g')
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('r', d => sizeMap[d.type])
      .attr('fill', d => colorMap[d.status])
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .style('filter', 'drop-shadow(2px 2px 4px rgba(0,0,0,0.1))'); // Add subtle shadow for depth

    // Create invisible larger click targets for easier interaction
    const clickTargets = canvas.append('g')
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('r', d => sizeMap[d.type] + 15) // Much larger click area
      .attr('fill', 'transparent')
      .style('cursor', 'pointer')
    
    // Apply drag and click behaviors to the larger click targets
    clickTargets
      .call(d3.drag<SVGCircleElement, TagNode>()
        .on('start', (event, d) => {
          // Prevent zoom behavior during drag
          event.sourceEvent.stopPropagation();
          if (!event.active) simulation.alphaTarget(0.3).restart();
          
          // Mark node as being dragged
          const draggedTarget = d3.select(event.sourceEvent.target);
          const draggedNode = d3.select(node.nodes()[nodes.indexOf(d)]);
          draggedTarget.classed('dragging', true);
          
          // Fix the node position
          d.fx = d.x;
          d.fy = d.y;
          
          // Enhanced visual feedback during drag on the visible node
          draggedNode
            .style('cursor', 'grabbing')
            .attr('stroke', '#10b981')  // Green highlight during drag to differentiate from selection
            .attr('stroke-width', 4)
            .attr('r', sizeMap[d.type] * 1.3); // Slightly larger during drag
            
          // Highlight connected links during drag
          link
            .filter(l => (l.source as TagNode).id === d.id || (l.target as TagNode).id === d.id)
            .attr('stroke', '#10b981')
            .attr('stroke-width', 2.5)
            .attr('stroke-opacity', 1);
        })
        .on('drag', (event, d) => {
          // Update the fixed position as the node is dragged
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          
          // Remove dragging state after a short delay to prevent immediate click
          const draggedTarget = d3.select(event.sourceEvent.target);
          const draggedNode = d3.select(node.nodes()[nodes.indexOf(d)]);
          setTimeout(() => {
            draggedTarget.classed('dragging', false);
          }, 100);
          
          // Current: Release node to float naturally
          d.fx = null;
          d.fy = null;
          
          // Reset visual feedback based on selection state
          const isSelected = selectedNode?.id === d.id;
          draggedNode
            .style('cursor', 'pointer')
            .attr('stroke', isSelected ? '#3b82f6' : '#fff')
            .attr('stroke-width', isSelected ? 4 : 2)
            .attr('r', isSelected ? sizeMap[d.type] * 1.5 : sizeMap[d.type]);
            
          // Reset link highlighting
          link
            .attr('stroke', '#cbd5e1')
            .attr('stroke-opacity', 0.8)
            .attr('stroke-width', 1.5);
        })
      );

    // Add labels with better contrast
    const label = canvas.append('g')
      .selectAll('text')
      .data(nodes)
      .join('text')
      .text(d => d.name)
      .attr('font-size', d => d.type === 'root' ? '14px' : d.type === 'category' ? '12px' : '10px')
      .attr('font-weight', d => d.type === 'root' ? 'bold' : d.type === 'category' ? '600' : 'normal')
      .attr('text-anchor', 'middle')
      .attr('dy', d => sizeMap[d.type] + 15)
      .attr('fill', '#1f2937')  // darker text for better contrast
      .style('pointer-events', 'none');

    // Add hover and click interactions to click targets
    clickTargets
      .on('mouseover', function(event, d) {
        if (!d3.select(this).classed('dragging')) {
          const visualNode = d3.select(node.nodes()[nodes.indexOf(d)]);
          visualNode
            .transition()
            .duration(200)
            .attr('r', sizeMap[d.type] * 1.2)
            .attr('stroke-width', 3);
        }
      })
      .on('mouseout', function(event, d) {
        if (selectedNode?.id !== d.id && !d3.select(this).classed('dragging')) {
          const visualNode = d3.select(node.nodes()[nodes.indexOf(d)]);
          visualNode
            .transition()
            .duration(200)
            .attr('r', sizeMap[d.type])
            .attr('stroke-width', 2);
        }
      })
      .on('click', function(event, d) {
        // Only process click if it wasn't a drag operation
        if (!d3.select(this).classed('dragging')) {
          // Prevent zoom behavior on click
          event.stopPropagation();
          setSelectedNode(d);
          
          // Reset all nodes to default state
          node
            .classed('selected', false)
            .transition()
            .duration(200)
            .attr('r', d => sizeMap[d.type])
            .attr('stroke-width', 2)
            .attr('stroke', '#fff');
          
          // Highlight selected node
          const visualNode = d3.select(node.nodes()[nodes.indexOf(d)]);
          visualNode
            .classed('selected', true)
            .transition()
            .duration(200)
            .attr('r', sizeMap[d.type] * 1.5)
            .attr('stroke-width', 4)
            .attr('stroke', '#3b82f6'); // Blue stroke for selected state
        }
      });

    // Helper function to calculate link endpoints that don't overlap nodes
    const calculateLinkEndpoints = (link: TagLink) => {
      const source = link.source as TagNode;
      const target = link.target as TagNode;
      
      if (!source.x || !source.y || !target.x || !target.y) {
        return { x1: 0, y1: 0, x2: 0, y2: 0 };
      }
      
      // Calculate the distance and angle between nodes
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance === 0) {
        return { x1: source.x, y1: source.y, x2: target.x, y2: target.y };
      }
      
      // Get node radii with some padding
      const sourceRadius = sizeMap[source.type] + 2;
      const targetRadius = sizeMap[target.type] + 2;
      
      // Calculate unit vector
      const unitX = dx / distance;
      const unitY = dy / distance;
      
      // Calculate start and end points at edge of circles
      const x1 = source.x + (unitX * sourceRadius);
      const y1 = source.y + (unitY * sourceRadius);
      const x2 = target.x - (unitX * targetRadius);
      const y2 = target.y - (unitY * targetRadius);
      
      return { x1, y1, x2, y2 };
    };

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .each(function(d) {
          const endpoints = calculateLinkEndpoints(d);
          d3.select(this)
            .attr('x1', endpoints.x1)
            .attr('y1', endpoints.y1)
            .attr('x2', endpoints.x2)
            .attr('y2', endpoints.y2);
        });

      // Update both visible nodes and click targets
      node
        .attr('cx', d => d.x!)
        .attr('cy', d => d.y!);
        
      clickTargets
        .attr('cx', d => d.x!)
        .attr('cy', d => d.y!);

      label
        .attr('x', d => d.x!)
        .attr('y', d => d.y!);
    });

    // Handle resize
    const handleResize = () => {
      if (!svgRef.current) return;
      
      const container = svgRef.current.parentElement;
      const newContainerWidth = container?.offsetWidth || 900;
      const newWidth = Math.min(newContainerWidth - 32, 900);
      const newHeight = Math.max(500, Math.min(newWidth * 0.8, 700));
      
      // Update SVG dimensions
      svg
        .attr('height', newHeight)
        .attr('viewBox', `0 0 ${newWidth} ${newHeight}`);
      
      // Update simulation center
      simulation.force('center', d3.forceCenter(newWidth / 2, newHeight / 2));
      simulation.alpha(0.3).restart();
    };

    // Add resize listener
    const resizeObserver = new ResizeObserver(handleResize);
    if (svgRef.current?.parentElement) {
      resizeObserver.observe(svgRef.current.parentElement);
    }

    return () => {
      simulation.stop();
      resizeObserver.disconnect();
    };
  }, [currentAnalysis]);

  if (!currentAnalysis) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h3 className="text-2xl font-semibold text-gray-900">SEO Tag Map</h3>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm font-medium text-gray-700">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-green-600 mr-2"></div>
            <span>Good</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-orange-600 mr-2"></div>
            <span>Warning</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-red-600 mr-2"></div>
            <span>Error</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-gray-600 mr-2"></div>
            <span>Missing</span>
          </div>
        </div>
      </div>
      
      <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">💡</span>
              <span className="font-semibold text-blue-800">Interactive Controls:</span>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 text-sm text-blue-700">
              <div className="flex items-center gap-1 px-2 py-1 bg-white/60 rounded-md">
                <span>🖱️</span>
                <span>Drag to pan</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-white/60 rounded-md">
                <span>🔍</span>
                <span>Scroll to zoom</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-white/60 rounded-md">
                <span>👆</span>
                <span>Double-click reset</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 rounded-md border border-blue-200">
                <span>🎯</span>
                <span className="font-semibold">Drag nodes</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-purple-100 rounded-md border border-purple-200">
                <span>👆</span>
                <span className="font-semibold">Click to select</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/80 rounded-lg border border-blue-200">
            <span className="text-xs font-medium text-blue-600">Zoom:</span>
            <span className="text-sm font-bold text-blue-800">{Math.round(transform.k * 100)}%</span>
          </div>
        </div>
      </div>
      
      {/* Visualization Container */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
        <div className="p-4 border-b border-gray-200">
          <h4 className="font-semibold text-gray-900">Interactive Visualization</h4>
          <p className="text-sm text-gray-600 mt-1">Drag, zoom, and click on nodes to explore SEO elements</p>
        </div>
        <div className="p-4">
          <div className="relative" style={{minHeight: '500px'}}>
            <svg ref={svgRef} className="border border-gray-200 rounded w-full bg-gray-50" style={{minHeight: '500px'}}></svg>
            
            {/* Zoom Control Buttons */}
            <div className="absolute top-4 right-4 flex flex-col gap-1 bg-white rounded-lg shadow-md border border-gray-200 p-1">
              <button
                onClick={() => {
                  if (svgRef.current) {
                    const svg = d3.select(svgRef.current);
                    const zoomBehavior = (svg.node() as any).__zoomBehavior;
                    if (zoomBehavior) {
                      svg.transition().duration(300).call(zoomBehavior.scaleBy, 1.5);
                    }
                  }
                }}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors text-lg font-bold"
                title="Zoom In"
              >
                +
              </button>
              <button
                onClick={() => {
                  if (svgRef.current) {
                    const svg = d3.select(svgRef.current);
                    const zoomBehavior = (svg.node() as any).__zoomBehavior;
                    if (zoomBehavior) {
                      svg.transition().duration(300).call(zoomBehavior.scaleBy, 0.67);
                    }
                  }
                }}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors text-lg font-bold"
                title="Zoom Out"
              >
                −
              </button>
              <button
                onClick={() => {
                  if (svgRef.current) {
                    const svg = d3.select(svgRef.current);
                    const zoomBehavior = (svg.node() as any).__zoomBehavior;
                    if (zoomBehavior) {
                      svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
                    }
                  }
                }}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors text-lg font-medium"
                title="Reset Zoom"
              >
                ⌂
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Information Panel Container */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <h4 className="font-semibold text-gray-900">Node Information</h4>
          <p className="text-sm text-gray-600 mt-1">Click on any node to see detailed information</p>
        </div>
        <div className="p-6">
          {selectedNode ? (
            <>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-lg">{selectedNode.name}</h4>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-gray-400 hover:text-gray-600 text-lg"
                  title="Clear selection"
                >
                  ×
                </button>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-medium text-gray-900">Type:</span>
                  <div className="mt-1">
                    <span className="capitalize bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                      {selectedNode.type}
                    </span>
                  </div>
                </div>
                
                {selectedNode.score !== undefined && (
                  <div>
                    <span className="font-medium text-gray-900">Score:</span>
                    <div className="mt-1">
                      <span className={`font-bold text-lg ${
                        selectedNode.score >= 80 ? 'text-green-600' : 
                        selectedNode.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {selectedNode.score}/100
                      </span>
                    </div>
                  </div>
                )}
                
                {selectedNode.value && (
                  <div>
                    <span className="font-medium text-gray-900">Value:</span>
                    <div className="mt-1 p-3 bg-gray-50 rounded border text-gray-700 break-words text-sm leading-relaxed">
                      {selectedNode.value}
                    </div>
                  </div>
                )}
                
                <div>
                  <span className="font-medium text-gray-900">Status:</span>
                  <div className="mt-1">
                    <span className={`capitalize font-semibold px-2 py-1 rounded-full text-xs ${
                      selectedNode.status === 'good' ? 'bg-green-100 text-green-700' :
                      selectedNode.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                      selectedNode.status === 'error' ? 'bg-red-100 text-red-700' : 
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {selectedNode.status}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500">
              <div className="text-4xl mb-3">👆</div>
              <h4 className="font-semibold text-gray-700 mb-2">Click on a node</h4>
              <p className="text-sm leading-relaxed">
                Click on any node in the visualization to see detailed information about that SEO element.
              </p>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-xs text-blue-700 font-medium mb-1">Node Types:</div>
                <div className="text-xs text-blue-600 space-y-1">
                  <div>• <strong>Root:</strong> Overall SEO score</div>
                  <div>• <strong>Categories:</strong> Grouped metrics</div>
                  <div>• <strong>Tags:</strong> Individual SEO elements</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}