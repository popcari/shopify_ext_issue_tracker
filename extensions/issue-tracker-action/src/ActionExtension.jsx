import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useCallback, useEffect, useState } from "preact/hooks";
import { getIssues, updateIssues } from "./utils";

function generateId(allIssues) {
  return !allIssues?.length ? 0 : allIssues[allIssues.length - 1].id + 1;
}

function validateForm({ title, description }) {
  return {
    isValid: Boolean(title) && Boolean(description),
    errors: {
      title: !title,
      description: !description,
    },
  };
}

export default async () => {
  render(<Extension />, document.body);
};

function Extension() {
  const {
    i18n,
    close,
    data,
    extension: { target },
  } = shopify;
  const [issue, setIssue] = useState({ title: "", description: "" });
  const [allIssues, setAllIssues] = useState([]);
  const [formErrors, setFormErrors] = useState(null);
  const { title, description } = issue;

  console.log("data --->", data);

  useEffect(() => {
    getIssues(data.selected[0].id).then((issues) => setAllIssues(issues || []));
  }, [data.selected]);

  const onSubmit = useCallback(async () => {
    const { isValid, errors } = validateForm(issue);
    setFormErrors(errors);

    if (isValid) {
      const res = await updateIssues(data.selected[0].id, [
        ...allIssues,
        {
          id: generateId(allIssues),
          completed: false,
          ...issue,
        },
      ]);
      console.log("updateIssues result --->", JSON.stringify(res, null, 2));
      close();
    }
  }, [issue, data.selected, allIssues, close]);

  return (
    <s-admin-action>
      <s-stack direction="block">
        <s-text type="strong">{i18n.translate("welcome", { target })}</s-text>
        <s-text-field
          label="Title"
          value={title}
          error={formErrors?.title ? "Please enter a title" : undefined}
          onChange={(e) =>
            setIssue((prev) => ({ ...prev, title: e.currentTarget.value }))
          }
          maxLength={50}
        />
        <s-text-area
          label="Description"
          value={description}
          error={
            formErrors?.description ? "Please enter a description" : undefined
          }
          onChange={(e) =>
            setIssue((prev) => ({
              ...prev,
              description: e.currentTarget.value,
            }))
          }
          maxLength={300}
        />
      </s-stack>
      <s-button slot="primary-action" onClick={onSubmit}>
        Create
      </s-button>
      <s-button slot="secondary-actions" onClick={() => close()}>
        Cancel
      </s-button>
    </s-admin-action>
  );
}
