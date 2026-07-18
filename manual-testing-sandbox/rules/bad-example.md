<bad-example>
Triple backticks with line numbers for filenames place a UI element that takes up the entire line.
If you want inline references as part of a sentence, you should use single backticks instead.

Bad: The TODO element (`12:14:app/components/Todo.tsx`) contains the bug you are looking for.

Good: The TODO element (`app/components/Todo.tsx`) contains the bug you are looking for.
</bad-example>

<bad-example>
Includes language tag (not necessary for code REFERENCES), omits the startLine and endLine which are REQUIRED for code references:

```typescript:app/components/Todo.tsx
export const Todo = () => {
  return <div>Todo</div>;
};
```

</bad-example>

<bad-example>
- Empty code block (will break rendering)
- Citation is surrounded by parentheses which looks bad in the UI as the triple backticks codeblocks uses up an entire line:

(```12:14:app/components/Todo.tsx

````)
</bad-example>

<bad-example>
The opening triple backticks are duplicated (the first triple backticks with the required components are all that should be used):

```12:14:app/components/Todo.tsx
````

export const Todo = () => {
return <div>Todo</div>;
};

````
</bad-example>

<bad-example>
Do not mix format - no line numbers for new code:

```1:3:python
for i in range(10):
    print(i)
````

</bad-example>

<bad-example>
```python
1  for i in range(10):
2      print(i)
```
</bad-example>

<bad-example>
- Here's a Python loop:
  ```python
  for i in range(10):
      print(i)
  ```
</bad-example>

<bad-example>
Here's the implementation:
```12:15:src/utils.ts
export function helper() {
  return true;
}
```
</bad-example>
