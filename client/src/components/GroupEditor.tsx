import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CURRENT_MEMBER_ID,
  groupTypes,
  initialsFor,
  memberHasGroupHistory,
  newId,
  type Group,
  type Member,
  type Workspace,
} from "@/lib/tabby";

type Props = {
  workspace: Workspace;
  group?: Group;
  onClose: () => void;
  onSave: (group: Group, newMembers: Member[]) => void;
};

export default function GroupEditor({
  workspace,
  group,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState(group?.name ?? "");
  const [emoji, setEmoji] = useState(group?.emoji ?? "🏠");
  const [type, setType] = useState<NonNullable<Group["type"]>>(
    group?.type ?? "Other"
  );
  const [format, setFormat] = useState<"temporary" | "ongoing">(
    group?.format ?? "ongoing"
  );
  const [description, setDescription] = useState(group?.description ?? "");
  const [selected, setSelected] = useState(
    group?.memberIds ?? [CURRENT_MEMBER_ID]
  );
  const [newMembers, setNewMembers] = useState<Member[]>([]);
  const [memberName, setMemberName] = useState("");
  const [error, setError] = useState("");
  const allMembers = [...workspace.members, ...newMembers];

  function addMember() {
    const value = memberName.trim();
    if (!value) return setError("Enter a name for the demo member.");
    if (
      allMembers.some(
        member => member.name.toLowerCase() === value.toLowerCase()
      )
    ) {
      return setError("That name already exists. Select the person below.");
    }
    const id = newId("member");
    setNewMembers(current => [
      ...current,
      {
        id,
        name: value,
        email: "",
        initials: initialsFor(value),
        color: "#74AFA0",
      },
    ]);
    setSelected(current => [...current, id]);
    setMemberName("");
    setError("");
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError("Give your group a name.");
    if (memberName.trim())
      return setError(
        "Add the typed member with Add person, or clear the name before saving."
      );
    const now = new Date();
    onSave(
      {
        archived: group?.archived ?? false,
        id: group?.id ?? newId("group"),
        inviteCode:
          group?.inviteCode ??
          `TABBY-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt:
          group?.createdAt ??
          `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`,
        name: name.trim(),
        emoji,
        type,
        format,
        description: description.trim(),
        currency: "CAD",
        memberIds: selected,
      },
      newMembers.filter(member => selected.includes(member.id))
    );
  }

  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {group ? "Group settings" : "Create a group"}
          </DialogTitle>
          <DialogDescription>
            Demo workspace · changes stay in this browser. Adding people does
            not send invitations.
          </DialogDescription>
        </DialogHeader>
        <form className="form-stack" onSubmit={save}>
          <label>
            Group name
            <input
              autoFocus
              maxLength={80}
              value={name}
              onChange={event => setName(event.target.value)}
            />
          </label>
          <div className="form-two">
            <label>
              Group icon
              <select
                value={emoji}
                onChange={event => setEmoji(event.target.value)}
              >
                {Array.from(
                  new Set([emoji, "🏠", "✨", "🗾", "🍜", "🎟️", "🌴"])
                ).map(icon => (
                  <option key={icon}>{icon}</option>
                ))}
              </select>
            </label>
            <label>
              Group type
              <select
                value={type}
                onChange={event => setType(event.target.value as typeof type)}
              >
                {groupTypes.map(item => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-two">
            <label>
              Group format
              <select
                value={format}
                onChange={event =>
                  setFormat(event.target.value as typeof format)
                }
              >
                <option value="ongoing">Ongoing</option>
                <option value="temporary">Temporary</option>
              </select>
            </label>
            <label>
              Currency
              <input value="CAD — Canadian dollar" readOnly />
            </label>
          </div>
          <p className="field-hint">
            This demo uses CAD throughout. Other currencies will be available
            when balances support them.
          </p>
          <label>
            Description (optional)
            <input
              maxLength={240}
              value={description}
              onChange={event => setDescription(event.target.value)}
            />
          </label>
          <fieldset>
            <legend className="font-semibold">
              Members ({selected.length})
            </legend>
            <p className="field-hint">
              Keep yourself and anyone with financial history in this group.
            </p>
            <div className="space-y-2 mt-3">
              {allMembers.map(member => {
                const locked =
                  member.id === CURRENT_MEMBER_ID ||
                  Boolean(
                    group &&
                      memberHasGroupHistory(workspace, group.id, member.id)
                  );
                return (
                  <label key={member.id} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      style={{ width: 18, height: 18 }}
                      checked={selected.includes(member.id)}
                      disabled={locked}
                      onChange={event =>
                        setSelected(current =>
                          event.target.checked
                            ? [...current, member.id]
                            : current.filter(id => id !== member.id)
                        )
                      }
                    />
                    <span>
                      {member.id === CURRENT_MEMBER_ID
                        ? `${member.name} (you)`
                        : member.name}
                      {locked && member.id !== CURRENT_MEMBER_ID
                        ? " · has history"
                        : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <label>
            New demo member
            <input
              maxLength={80}
              value={memberName}
              onChange={event => setMemberName(event.target.value)}
              placeholder="e.g. Jamie Lee"
            />
          </label>
          <button
            type="button"
            className="button button-outline"
            onClick={addMember}
          >
            Add person
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              className="button button-outline"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="button button-dark">
              {group ? "Save changes" : "Create group"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
