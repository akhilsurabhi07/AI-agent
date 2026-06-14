import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEditorStore } from '@/store/editor-store';
import { PortfolioSection } from '@/types/portfolio';
import AnimationPicker from './AnimationPicker';
import {
  GripVertical,
  Eye,
  EyeOff,
  Edit2,
  Sparkles,
  Trash2,
  Plus,
  Check,
  ChevronLeft,
} from 'lucide-react';

export default function SectionEditor() {
  const { portfolio, reorderSections, selectedSectionId, setSelectedSection, updateSection } = useEditorStore();
  const [isRegenerating, setIsRegenerating] = useState<string | null>(null);

  if (!portfolio) {
    return (
      <div style={{ padding: 20, color: '#6b7280', fontSize: 14 }}>
        No active portfolio session. Please upload a resume first.
      </div>
    );
  }

  const sections = [...portfolio.sections].sort((a, b) => a.order - b.order);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      const reordered = arrayMove(sections, oldIndex, newIndex);
      reorderSections(reordered);
    }
  };

  const toggleVisibility = (id: string, current: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    updateSection(id, { visible: !current });
  };

  const handleRegenerate = async (section: PortfolioSection, e: React.MouseEvent) => {
    e.stopPropagation();
    const rawText = localStorage.getItem('last_uploaded_resume_text') || '';
    if (!rawText) {
      alert('Original resume text not found. Please re-upload or edit manually.');
      return;
    }

    setIsRegenerating(section.id);
    try {
      const res = await fetch('/api/parse-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: rawText,
          sectionType: section.type,
          tone: 'professional',
        }),
      });
      const data = await res.json();
      if (res.ok && data.sectionContent) {
        updateSection(section.id, { content: data.sectionContent });
      } else {
        alert(data.error || 'Failed to regenerate section.');
      }
    } catch {
      alert('Failed to connect to parser API.');
    } finally {
      setIsRegenerating(null);
    }
  };

  // If a section is selected for editing, show the detailed editor view
  if (selectedSectionId) {
    const section = sections.find((s) => s.id === selectedSectionId);
    if (section) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'white' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
            <button
              onClick={() => setSelectedSection(null)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4b5563',
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#111827', textTransform: 'capitalize' }}>
              Edit {section.type}
            </span>
          </div>

          {/* Form scroll area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Animation Config Panel */}
            <div style={{ padding: 16, background: '#f9fafb', borderRadius: 12, border: '1px solid #f3f4f6' }}>
              <AnimationPicker
                currentConfig={section.animation}
                onChange={(animUpdates) => updateSection(section.id, { animation: { ...section.animation, ...animUpdates } })}
              />
            </div>

            {/* Section Specific Content Fields */}
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
                Section Content
              </p>
              <ContentEditorFields section={section} onUpdate={(content) => updateSection(section.id, { content })} />
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'white' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #f3f4f6' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#111827', fontFamily: 'Syne, sans-serif' }}>
          Portfolio Sections
        </h2>
        <p style={{ fontSize: 12, color: '#6b7280', margin: '4px 0 0' }}>
          Drag to reorder, toggle visibility, or select to edit
        </p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sections.map((section) => (
                <SortableItem
                  key={section.id}
                  section={section}
                  onSelect={() => setSelectedSection(section.id)}
                  onToggleVis={(e) => toggleVisibility(section.id, section.visible, e)}
                  onRegen={(e) => handleRegenerate(section, e)}
                  isRegenerating={isRegenerating === section.id}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}

function SortableItem({
  section,
  onSelect,
  onToggleVis,
  onRegen,
  isRegenerating,
}: {
  section: PortfolioSection;
  onSelect: () => void;
  onToggleVis: (e: React.MouseEvent) => void;
  onRegen: (e: React.MouseEvent) => void;
  isRegenerating: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 999 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      onClick={onSelect}
      className={`group-editor-card`}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px',
        border: '1px solid #e5e7eb',
        borderRadius: 12,
        background: 'white',
        cursor: 'pointer',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        transition: 'border-color 0.15s, box-shadow 0.15s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Grip Icon */}
        <div
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          style={{ cursor: 'grab', color: '#9ca3af', display: 'flex', alignItems: 'center' }}
        >
          <GripVertical size={16} />
        </div>

        {/* Section Detail */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: section.visible ? '#111827' : '#9ca3af', textTransform: 'capitalize' }}>
            {section.type}
          </span>
          <span style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>
            {section.animation.entrance} · {section.animation.duration}ms
          </span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={(e) => e.stopPropagation()}>
        {/* Regenerate AI */}
        <button
          onClick={onRegen}
          disabled={isRegenerating}
          title="Regenerate with AI"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 6,
            borderRadius: 6,
            color: '#6b7280',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
        >
          <Sparkles size={14} className={isRegenerating ? 'animate-pulse text-indigo-500' : ''} />
        </button>

        {/* Visibility */}
        <button
          onClick={onToggleVis}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 6,
            borderRadius: 6,
            color: section.visible ? '#3b82f6' : '#9ca3af',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
        >
          {section.visible ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>

        {/* Edit Button */}
        <button
          onClick={onSelect}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 6,
            borderRadius: 6,
            color: '#4b5563',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
        >
          <Edit2 size={13} />
        </button>
      </div>
    </div>
  );
}

function ContentEditorFields({
  section,
  onUpdate,
}: {
  section: PortfolioSection;
  onUpdate: (content: Record<string, any>) => void;
}) {
  const content = section.content;

  // ── HERO EDITOR ──────────────────────────────────────────────────────────
  if (section.type === 'hero') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4 }}>Name</label>
          <input
            type="text"
            value={content.name || ''}
            onChange={(e) => onUpdate({ ...content, name: e.target.value })}
            style={{ width: '100%', padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13 }}
          />
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4 }}>Tagline / Title</label>
          <input
            type="text"
            value={content.title || ''}
            onChange={(e) => onUpdate({ ...content, title: e.target.value })}
            style={{ width: '100%', padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13 }}
          />
        </div>
      </div>
    );
  }

  // ── ABOUT EDITOR ─────────────────────────────────────────────────────────
  if (section.type === 'about') {
    return (
      <div>
        <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4 }}>Bio / Summary</label>
        <textarea
          value={content.bio || ''}
          onChange={(e) => onUpdate({ ...content, bio: e.target.value })}
          style={{ width: '100%', padding: '12px 14px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13, minHeight: 120, resize: 'vertical' }}
        />
      </div>
    );
  }

  // ── EXPERIENCE EDITOR ────────────────────────────────────────────────────
  if (section.type === 'experience') {
    const items = content.items || [];
    const updateItem = (idx: number, field: string, val: any) => {
      const updated = items.map((item: any, i: number) => (i === idx ? { ...item, [field]: val } : item));
      onUpdate({ ...content, items: updated });
    };
    const deleteItem = (idx: number) => {
      const filtered = items.filter((_: any, i: number) => i !== idx);
      onUpdate({ ...content, items: filtered });
    };
    const addItem = () => {
      const newItem = { role: 'New Role', company: 'Company', duration: 'Date', description: 'Brief description' };
      onUpdate({ ...content, items: [...items, newItem] });
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((item: any, idx: number) => (
          <div key={idx} style={{ padding: 14, border: '1px solid #e5e7eb', borderRadius: 12, position: 'relative' }}>
            <button
              onClick={() => deleteItem(idx)}
              style={{ position: 'absolute', top: 12, right: 12, border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}
            >
              <Trash2 size={14} />
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Role</label>
                <input
                  type="text"
                  value={item.role || ''}
                  onChange={(e) => updateItem(idx, 'role', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Company</label>
                <input
                  type="text"
                  value={item.company || ''}
                  onChange={(e) => updateItem(idx, 'company', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
                />
              </div>
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Duration</label>
              <input
                type="text"
                value={item.duration || ''}
                onChange={(e) => updateItem(idx, 'duration', e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Description</label>
              <textarea
                value={item.description || ''}
                onChange={(e) => updateItem(idx, 'description', e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12, minHeight: 60 }}
              />
            </div>
          </div>
        ))}
        <button
          onClick={addItem}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: 10,
            borderRadius: 8,
            border: '1px dashed #cccccc',
            background: 'none',
            fontSize: 13,
            fontWeight: 600,
            color: '#4b5563',
            cursor: 'pointer',
          }}
        >
          <Plus size={14} /> Add Experience
        </button>
      </div>
    );
  }

  // ── PROJECTS EDITOR ──────────────────────────────────────────────────────
  if (section.type === 'projects') {
    const items = content.items || [];
    const updateItem = (idx: number, field: string, val: any) => {
      const updated = items.map((item: any, i: number) => (i === idx ? { ...item, [field]: val } : item));
      onUpdate({ ...content, items: updated });
    };
    const deleteItem = (idx: number) => {
      const filtered = items.filter((_: any, i: number) => i !== idx);
      onUpdate({ ...content, items: filtered });
    };
    const addItem = () => {
      const newItem = { name: 'New Project', description: 'Brief description', technologies: [] };
      onUpdate({ ...content, items: [...items, newItem] });
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((item: any, idx: number) => (
          <div key={idx} style={{ padding: 14, border: '1px solid #e5e7eb', borderRadius: 12, position: 'relative' }}>
            <button
              onClick={() => deleteItem(idx)}
              style={{ position: 'absolute', top: 12, right: 12, border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}
            >
              <Trash2 size={14} />
            </button>
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Project Name</label>
              <input
                type="text"
                value={item.name || ''}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
              />
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Description</label>
              <textarea
                value={item.description || ''}
                onChange={(e) => updateItem(idx, 'description', e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12, minHeight: 60 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={item.technologies?.join(', ') || ''}
                onChange={(e) =>
                  updateItem(
                    idx,
                    'technologies',
                    e.target.value.split(',').map((t) => t.trim())
                  )
                }
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
              />
            </div>
          </div>
        ))}
        <button
          onClick={addItem}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: 10,
            borderRadius: 8,
            border: '1px dashed #cccccc',
            background: 'none',
            fontSize: 13,
            fontWeight: 600,
            color: '#4b5563',
            cursor: 'pointer',
          }}
        >
          <Plus size={14} /> Add Project
        </button>
      </div>
    );
  }

  // ── SKILLS EDITOR ────────────────────────────────────────────────────────
  if (section.type === 'skills') {
    const categories = content.categories || {};
    const deleteCategory = (catKey: string) => {
      const updated = { ...categories };
      delete updated[catKey];
      onUpdate({ ...content, categories: updated });
    };
    const updateCategoryName = (oldKey: string, newKey: string) => {
      if (!newKey.trim() || oldKey === newKey) return;
      const updated = { ...categories };
      updated[newKey] = updated[oldKey];
      delete updated[oldKey];
      onUpdate({ ...content, categories: updated });
    };
    const updateCategorySkills = (catKey: string, val: string) => {
      const updated = {
        ...categories,
        [catKey]: val.split(',').map((s) => s.trim()),
      };
      onUpdate({ ...content, categories: updated });
    };
    const addCategory = () => {
      const updated = { ...categories, 'New Category': [] };
      onUpdate({ ...content, categories: updated });
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {Object.entries(categories).map(([catKey, skillsVal]: [string, any], idx) => (
          <div key={idx} style={{ padding: 14, border: '1px solid #e5e7eb', borderRadius: 12, position: 'relative' }}>
            <button
              onClick={() => deleteCategory(catKey)}
              style={{ position: 'absolute', top: 12, right: 12, border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}
            >
              <Trash2 size={14} />
            </button>
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>Category Title</label>
              <input
                type="text"
                defaultValue={catKey}
                onBlur={(e) => updateCategoryName(catKey, e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 2 }}>
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsVal?.join(', ') || ''}
                onChange={(e) => updateCategorySkills(catKey, e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 12 }}
              />
            </div>
          </div>
        ))}
        <button
          onClick={addCategory}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: 10,
            borderRadius: 8,
            border: '1px dashed #cccccc',
            background: 'none',
            fontSize: 13,
            fontWeight: 600,
            color: '#4b5563',
            cursor: 'pointer',
          }}
        >
          <Plus size={14} /> Add Skill Category
        </button>
      </div>
    );
  }

  // ── CONTACT EDITOR ───────────────────────────────────────────────────────
  if (section.type === 'contact') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {['email', 'linkedin', 'github', 'phone'].map((field) => (
          <div key={field}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4, textTransform: 'capitalize' }}>
              {field}
            </label>
            <input
              type="text"
              value={content[field] || ''}
              onChange={(e) => onUpdate({ ...content, [field]: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13 }}
            />
          </div>
        ))}
      </div>
    );
  }

  return null;
}
