<good-example>
```startLine:endLine:filepath
// code content here
```
</good-example>

<good-example>
References a Todo component existing in the (example) codebase with all required components:

```12:14:app/components/Todo.tsx
export const Todo = () => {
  return <div>Todo</div>;
};
```

</good-example>

<good-example>
References a fetchData function existing in the (example) codebase, with truncated middle section:

```23:45:app/utils/api.ts
export async function fetchData(endpoint: string) {
  const headers = getAuthHeaders();
  // ... validation and error handling ...
  return await fetch(endpoint, { headers });
}
```

</good-example>

<good-example>
Here's a Python example:

```python
for i in range(10):
    print(i)
```

</good-example>

<good-example>
Here's a bash command:

```bash
sudo apt update && sudo apt upgrade -y
```

</good-example>

<good-example>
```python
for i in range(10):
    print(i)
```
</good-example>

<good-example>
Here's the implementation:

```12:15:src/utils.ts
export function helper() {
  return true;
}
```

</good-example>
