export type EntityType = 'person' | 'organization' | 'event' | 'place' | 'date';

export type TheoryCategory =
  | 'government_coverup'
  | 'aliens_ufos'
  | 'ancient_civilizations'
  | 'corporate_conspiracy'
  | 'health_medical'
  | 'historical_events'
  | 'secret_societies'
  | 'technology'
  | 'environmental'
  | 'financial'
  | 'other';

export interface Category {
  id: string;
  name: string;
  category_type: TheoryCategory;
  color: string;
  description: string | null;
  created_at: string;
}

export interface Theory {
  id: string;
  user_id: string;
  title: string;
  summary: string;
  instagram_url: string;
  video_url: string | null;
  transcript: string | null;
  ocr_text: string | null;
  category_id: string | null;
  connection_count: number;
  user_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  description: string | null;
  created_at: string;
}

export interface TheoryEntity {
  id: string;
  theory_id: string;
  entity_id: string;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  created_at: string;
}

export interface TheoryTag {
  id: string;
  theory_id: string;
  tag_id: string;
  created_at: string;
}

export interface TheoryClaim {
  id: string;
  theory_id: string;
  claim_text: string;
  claim_order: number;
  created_at: string;
}

export interface TheoryConnection {
  id: string;
  theory_a_id: string;
  theory_b_id: string;
  connection_strength: number;
  connection_reason: string | null;
  shared_entities: string[] | null;
  created_at: string;
}

// Extended types with relations
export interface TheoryWithDetails extends Theory {
  category?: Category;
  entities?: Entity[];
  tags?: Tag[];
  claims?: TheoryClaim[];
  connections?: TheoryConnection[];
}

export interface NetworkNode {
  id: string;
  data: {
    title: string;
    category: string;
    categoryColor: string;
    connectionCount: number;
  };
  position: { x: number; y: number };
  type: string;
}

export interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
  style?: {
    stroke: string;
    strokeWidth: number;
  };
}
