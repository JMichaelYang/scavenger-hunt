export interface Database {
  prepare(sql: string): DatabaseStatement;
  batch<Row>(statements: DatabaseStatement[]): Promise<DatabaseResult<Row>[]>;
}

export interface DatabaseStatement {
  bind(...values: SqlValue[]): DatabaseStatement;
  all<Row>(): Promise<DatabaseResult<Row>>;
}

export interface DatabaseResult<Row> {
  results: Row[];
}

export type SqlValue = string | number | null;

export interface SqlStatement {
  sql: string;
  values: SqlValue[];
}

export class D1Source {
  constructor(private readonly database: Database) {}

  async read<Row>(query: SqlStatement): Promise<Row[]> {
    const { results } = await this.prepare(query).all<Row>();
    return results;
  }

  async readBatch<Rows extends unknown[]>(queries: { [Index in keyof Rows]: SqlStatement }): Promise<{
    [Index in keyof Rows]: Rows[Index][];
  }> {
    const results = await this.database.batch(queries.map((query) => this.prepare(query)));
    return results.map((result) => result.results) as { [Index in keyof Rows]: Rows[Index][] };
  }

  async writeBatch(statements: SqlStatement[]): Promise<void> {
    await this.database.batch(statements.map((statement) => this.prepare(statement)));
  }

  private prepare({ sql, values }: SqlStatement): DatabaseStatement {
    return this.database.prepare(sql).bind(...values);
  }
}
